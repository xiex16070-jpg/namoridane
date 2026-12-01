import type { Messages } from '../zh'
import copy from '../../../../data/site-copy.json'
import { adminData } from './adminData'
import { adminOrg } from './adminOrg'

export const ja: Messages = {
  home: copy.ja.home,
  browse: copy.ja.browse,
  detail: copy.ja.detail,
  common: copy.ja.common,
  characters: copy.ja.characters,
  shell: copy.ja.shell,
  stats: copy.ja.stats,
  lib: copy.ja.lib,
  storylines: copy.ja.storylines,
  about: copy.ja.about,
  adminData: __APP_MODE__ === 'public' ? null : adminData,
  adminOrg: __APP_MODE__ === 'public' ? null : adminOrg,
}
