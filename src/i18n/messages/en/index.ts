import type { Messages } from '../zh'
import copy from '../../../../data/site-copy.json'
import { adminData } from './adminData'
import { adminOrg } from './adminOrg'

export const en: Messages = {
  home: copy.en.home,
  browse: copy.en.browse,
  detail: copy.en.detail,
  common: copy.en.common,
  characters: copy.en.characters,
  shell: copy.en.shell,
  stats: copy.en.stats,
  lib: copy.en.lib,
  storylines: copy.en.storylines,
  about: copy.en.about,
  adminData: __APP_MODE__ === 'public' ? null : adminData,
  adminOrg: __APP_MODE__ === 'public' ? null : adminOrg,
}
