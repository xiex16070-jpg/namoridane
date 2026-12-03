import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n'
import { useAdminAuth } from '../state/adminAuth'
import { ADMIN_OWNER, ADMIN_REPOSITORY, tokenSetupUrl } from '../lib/admin-repository'
import type { Route } from '../lib/router'
import { OnlineAdminView } from './OnlineAdminView'
import './admin-login.css'

const labels = {
  zh: {
    eyebrow: 'GITHUB REPOSITORY ADMIN',
    title: '连接我的 GitHub 仓库',
    description: '登录并拉取你的 GitHub 仓库内容后，即可在全站自由编辑绘日记译文、其他画作、故事线、角色关系与站点文案，改动直接提交回仓库并自动触发部署。',
    repoLabel: '目标仓库',
    branchLabel: '同步分支',
    token: 'GitHub 访问令牌（Personal Access Token）',
    tokenPlaceholder: '粘贴 github_pat_… 或 ghp_… 令牌',
    remember: '在此设备保持登录（下次打开页面无需重新登录）',
    rememberHint: '令牌仅保存在当前浏览器本地并直连 GitHub API，可随时在后台一键退出清除。',
    signIn: '连接 GitHub 并拉取仓库',
    busy: '正在验证并拉取仓库…',
    restoringTitle: '正在自动恢复 GitHub 管理员会话…',
    restoringSub: '正在校验已保存的凭据并同步仓库最新提交，请稍候。',
    stepTitle: '首次连接只需 30 秒',
    step1: '点击下方按钮前往 GitHub，已自动预选你的 namoridane 仓库与 Contents 读写权限。',
    step2: '将有效期设为较长周期（如 90 天或更长）后生成令牌，粘贴到上方登录即可长期免重登。',
    setup: '一键前往 GitHub 创建专用令牌',
    show: '显示令牌',
    hide: '隐藏令牌',
    perks: [
      '自动记住登录，刷新或重新打开站点无需再次登录',
      '实时拉取 Git 仓库最新内容，未部署完成也能抢先预览',
      '全站详情页、画作灯箱、故事线与角色图鉴解锁就地快捷编辑',
    ],
  },
  ja: {
    eyebrow: 'GITHUB REPOSITORY ADMIN',
    title: 'GitHub リポジトリと連携してログイン',
    description: '管理者の GitHub リポジトリに接続すると、絵日記の訳文・その他のイラスト・ストーリー・相関図・サイト文案を自由に編集し、直接コミットできます。',
    repoLabel: '対象リポジトリ',
    branchLabel: '同期ブランチ',
    token: 'GitHub アクセストークン',
    tokenPlaceholder: 'github_pat_… または ghp_… を貼り付け',
    remember: 'この端末でログイン状態を保持する（次回以降は再ログイン不要）',
    rememberHint: 'トークンはこのブラウザ内にのみ保存され GitHub API にのみ送信されます。いつでもログアウトで消去できます。',
    signIn: 'GitHub に接続して同期する',
    busy: '確認してリポジトリを取得中…',
    restoringTitle: 'GitHub 管理者セッションを復元中…',
    restoringSub: '保存済みの認証情報を確認し、最新の更新を同期しています。',
    stepTitle: '初回設定（約 30 秒）',
    step1: '下のボタンから GitHub を開くと、namoridane リポジトリと Contents 読み書き権限が選択済みです。',
    step2: 'トークンを発行して貼り付けるだけで、次回からは自動でログインされます。',
    setup: 'GitHub で専用トークンを作成',
    show: '表示',
    hide: '隠す',
    perks: [
      'ログイン状態を自動保持し、ページ移動や再訪時の再入力が不要',
      'リポジトリの最新データを直接取得し、デプロイ前でも即時反映',
      '作品詳細・別冊イラスト・ストーリー・人物画面から直接編集へ移動',
    ],
  },
  en: {
    eyebrow: 'GITHUB REPOSITORY ADMIN',
    title: 'Connect your GitHub repository',
    description: 'Sign in once to pull your GitHub repository and freely edit diary translations, extra artworks, storylines, relationships, and site text with direct commits.',
    repoLabel: 'Repository',
    branchLabel: 'Branch',
    token: 'GitHub Personal Access Token',
    tokenPlaceholder: 'Paste your github_pat_… or ghp_… token',
    remember: 'Stay signed in on this device (skip sign-in on future visits)',
    rememberHint: 'Stored only in this browser and sent exclusively to api.github.com. Sign out anytime to wipe it.',
    signIn: 'Connect & pull repository',
    busy: 'Verifying & syncing…',
    restoringTitle: 'Restoring your GitHub session…',
    restoringSub: 'Verifying saved credentials and pulling the latest repository state.',
    stepTitle: 'First-time setup takes 30 seconds',
    step1: 'Open GitHub with the button below — namoridane and Contents read/write permissions are pre-selected.',
    step2: 'Generate the token and paste it above once; future visits will restore automatically.',
    setup: 'Create dedicated token on GitHub',
    show: 'Show token',
    hide: 'Hide token',
    perks: [
      'Persistent sign-in across refreshes and browser restarts',
      'Live Git pull previews edits before GitHub Pages finishes deploying',
      'Quick-edit buttons unlocked across Diary Detail, Extras, Storylines & Characters',
    ],
  },
}

export function AdminAccessView({ route }: { route?: Route }) {
  const { locale } = useI18n()
  const copy = labels[locale]
  const admin = useAdminAuth()
  const [token, setToken] = useState('')
  const [remember, setRemember] = useState(true)
  const [reveal, setReveal] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSignIn(event: FormEvent) {
    event.preventDefault()
    if (!token.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      await admin.signIn(token.trim(), remember)
      setToken('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure))
    } finally {
      setBusy(false)
    }
  }

  if (admin.status === 'restoring') {
    return (
      <section className="admin-login-shell">
        <div className="admin-login panel is-restoring">
          <div className="admin-login-badge">
            <Icon name="github" size={16} />
            <span>{ADMIN_REPOSITORY}</span>
          </div>
          <div className="spinner" />
          <h1>{copy.restoringTitle}</h1>
          <p>{copy.restoringSub}</p>
        </div>
      </section>
    )
  }

  const displayedError = error || admin.restoreError

  const loginPanel = (
    <section className="admin-login-shell">
      <div className="admin-login panel">
        <div className="admin-login-top">
          <div className="page-eyebrow">{copy.eyebrow}</div>
          <div className="admin-repo-card">
            <span className="admin-repo-icon">
              <Icon name="github" size={20} />
            </span>
            <div className="admin-repo-meta">
              <strong>{ADMIN_REPOSITORY}</strong>
              <span>
                {copy.repoLabel} · @{ADMIN_OWNER} · {copy.branchLabel} <code>main</code>
              </span>
            </div>
            <span className="badge badge-sage">HTTPS API</span>
          </div>
        </div>

        <h1>{copy.title}</h1>
        <p className="admin-login-lead">{copy.description}</p>

        <ul className="admin-perks">
          {copy.perks.map((perk) => (
            <li key={perk}>
              <Icon name="check" size={14} />
              <span>{perk}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={handleSignIn} className="admin-login-form">
          <label htmlFor="repo-token">{copy.token}</label>
          <div className="admin-token-input-wrap">
            <input
              className="input"
              id="repo-token"
              name="github-token"
              type={reveal ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={copy.tokenPlaceholder}
              spellcheck={false}
              autoCapitalize="none"
              value={token}
              required
              onChange={(event) => setToken(event.currentTarget.value)}
              disabled={busy}
            />
            <button
              type="button"
              className="icon-btn admin-token-eye"
              onClick={() => setReveal((v) => !v)}
              aria-label={reveal ? copy.hide : copy.show}
              title={reveal ? copy.hide : copy.show}
            >
              <Icon name="eye" size={16} />
            </button>
          </div>

          <label className="admin-remember-row">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.currentTarget.checked)}
              disabled={busy}
            />
            <span>{copy.remember}</span>
          </label>
          <small className="admin-login-privacy">{copy.rememberHint}</small>

          {displayedError && (
            <p role="alert" className="admin-login-error">
              <Icon name="info" size={14} />
              <span>{displayedError}</span>
            </p>
          )}

          <button className="btn btn-primary btn-lg" disabled={busy || !token.trim()}>
            <Icon name={busy ? 'sync' : 'github'} size={16} />
            {busy ? copy.busy : copy.signIn}
          </button>
        </form>

        <div className="admin-token-help">
          <div className="admin-token-help-head">
            <strong>{copy.stepTitle}</strong>
            <a className="btn btn-soft btn-sm" href={tokenSetupUrl} target="_blank" rel="noopener noreferrer">
              {copy.setup}
              <Icon name="share" size={12} />
            </a>
          </div>
          <ol className="admin-token-steps">
            <li>{copy.step1}</li>
            <li>{copy.step2}</li>
          </ol>
        </div>
      </div>
    </section>
  )

  return (
    <OnlineAdminView
      route={route}
      loginPanel={loginPanel}
      account={admin.isAuthenticated ? admin.account : null}
      profile={admin.profile}
      repoInfo={admin.repoInfo}
      repository={admin.repository}
      persistence={admin.persistence}
      commits={admin.commits}
      deployStatus={admin.deployStatus}
      syncing={admin.syncing}
      lastSyncedAt={admin.lastSyncedAt}
      onSync={() => void admin.refreshFromGit({ includeData: true })}
      onLogout={admin.logout}
    />
  )
}
