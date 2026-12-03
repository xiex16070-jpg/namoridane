"""Compare two built GitHub Pages editions under the same browser and CPU settings."""
import argparse
import functools
import gzip
import json
import os
import statistics
import threading
from contextlib import ExitStack
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class PagesHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.removeprefix("/namoridane"))

    def log_message(self, *args):
        pass


def serve(directory, stack):
    handler = functools.partial(PagesHandler, directory=str(directory))
    server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", 0), handler))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    stack.callback(server.shutdown)
    return f"http://127.0.0.1:{server.server_port}/namoridane/"


def run(browser, url):
    with browser.new_context(viewport={"width": 390, "height": 844}, locale="zh-CN") as context:
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
        page = context.new_page()
        cdp = context.new_cdp_session(page)
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        cdp.send("Network.enable")
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        page.add_init_script("""new PerformanceObserver(list => {
          window.lastLCP = list.getEntries().at(-1).startTime
        }).observe({type:'largest-contentful-paint', buffered:true});
        let start = 0, previous = 0, sum = 0;
        window.worstShift = 0;
        new PerformanceObserver(list => {
          for (const shift of list.getEntries()) {
            if (shift.hadRecentInput) continue;
            if (!sum || shift.startTime - previous > 1000 || shift.startTime - start > 5000) {
              start = shift.startTime;
              sum = 0;
            }
            previous = shift.startTime;
            sum += shift.value;
            window.worstShift = Math.max(window.worstShift, sum);
          }
        }).observe({type:'layout-shift', buffered:true})""")
        page.goto(url, wait_until="domcontentloaded")
        # The artwork of the day is the same diary entry in either edition.
        page.wait_for_function("""() => {
          const image = document.querySelector('.home img[src*="/images/thumb/"]')
          return image?.complete && image.naturalWidth > 0
        }""")
        page.wait_for_timeout(1500)
        return page.evaluate("""() => ({
          fcp_ms: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
          lcp_ms: Math.round(window.lastLCP),
          cls: Number(window.worstShift.toFixed(4)),
          diary_image_ms: Math.round(performance.getEntriesByName(
            document.querySelector('.home img[src*="/images/thumb/"]').currentSrc
          ).at(-1).responseEnd),
        })""")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("candidate", type=Path)
    parser.add_argument("--rounds", default=7, type=int)
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("--rounds must be positive")
    with ExitStack() as stack, sync_playwright() as playwright:
        dirs = [args.baseline.resolve(), args.candidate.resolve()]
        urls = [serve(directory, stack) for directory in dirs]
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        samples = [[], []]
        for i in range(args.rounds):
            for side in ((0, 1) if i % 2 == 0 else (1, 0)):
                samples[side].append(run(browser, urls[side]))
        for directory, rows in zip(dirs, samples):
            manifest = json.loads((directory / ".vite/manifest.json").read_text(encoding="utf8"))
            entry = (directory / manifest["index.html"]["file"]).read_bytes()
            medians = {key: statistics.median(row[key] for row in rows) for key in rows[0]}
            print(json.dumps(dict(directory=str(directory), browser=browser.version, samples=rows,
                                  median=medians, entry_bytes=len(entry),
                                  entry_gzip_bytes=len(gzip.compress(entry, mtime=0)))))
        browser.close()


if __name__ == "__main__":
    main()
