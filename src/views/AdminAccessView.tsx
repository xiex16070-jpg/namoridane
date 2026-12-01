import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n'
import { getLocale } from '../i18n/core'
import { ADMIN_REPOSITORY, loginToRepository, tokenSetupUrl } from '../lib/admin-repository'
import { OnlineAdminView } from './OnlineAdminView'
import './admin-login.css'

const labels = {
  zh: {
    title: '管理员登录', description: '使用本站 GitHub 仓库的管理员身份，编辑画作、绘日记和站点文案。',
    token: 'GitHub 访问令牌', signIn: '登录管理后台', busy: '正在验证…',
    setup: '在 GitHub 创建专用令牌', scope: '首次登录时，只选择 namoridane 仓库，并将 Contents 设为 Read and write。',
    privacy: '令牌仅发送给 GitHub。刷新或离开后台后需重新登录。',
  },
  ja: {
    title: '管理者ログイン', description: 'このサイトの GitHub リポジトリの管理者として、作品・絵日記・サイトの文章を編集できます。',
    token: 'GitHub アクセストークン', signIn: '管理画面にログイン', busy: '確認中…',
    setup: 'GitHub で専用トークンを作成', scope: '初回は対象リポジトリに namoridane のみを選び、Contents を Read and write に設定してください。',
    privacy: 'トークンの送信先は GitHub のみです。再読み込みや管理画面から移動した後は再ログインしてください。',
  },
  en: {
    title: 'Administrator sign-in', description: 'Sign in as a repository administrator to edit artwork, diary entries and site text.',
    token: 'GitHub access token', signIn: 'Sign in to the editor', busy: 'Verifying…',
    setup: 'Create a dedicated token on GitHub', scope: 'For your first sign-in, select only the namoridane repository and give Contents read and write access.',
    privacy: 'Your token goes only to GitHub. Sign in again after refreshing or leaving the editor.',
  },
}

export function AdminAccessView() {
  const { locale } = useI18n()
  const copy = labels[locale]
  const [session, setSession] = useState<Awaited<ReturnType<typeof loginToRepository>> | null>(null)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function signIn(event: FormEvent) {
    event.preventDefault()
    if (!token.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      setSession(await loginToRepository(token.trim(), getLocale))
      setToken('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure))
    } finally {
      setBusy(false)
    }
  }
  const loginPanel = (
    <section className="admin-login panel">
      <Icon name="edit" size={26} />
      <h1>{copy.title}</h1>
      <p>{copy.description}</p>
      <form onSubmit={signIn}>
        <label htmlFor="repo-token">{copy.token}</label>
        <input className="input" id="repo-token" name="github-token" type="password" autoComplete="current-password"
          spellCheck={false} autoCapitalize="none" value={token} required
          onChange={(event) => setToken(event.target.value)} disabled={busy} />
        <small>{copy.privacy}</small>
        {error && <p role="alert" className="admin-login-error">{error}</p>}
        <button className="btn btn-primary" disabled={busy || !token.trim()}>{busy ? copy.busy : copy.signIn}</button>
      </form>
      <div className="admin-token-help">
        <a href={tokenSetupUrl} target="_blank" rel="noopener noreferrer">{copy.setup} <Icon name="share" size={12} /></a>
        <p>{copy.scope}</p>
        <code>{ADMIN_REPOSITORY}</code>
      </div>
    </section>
  )
  return <OnlineAdminView loginPanel={loginPanel} account={session?.account ?? null}
    repository={session?.repository ?? null} onLogout={() => setSession(null)} />
}
