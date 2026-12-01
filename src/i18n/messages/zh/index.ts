import copy from '../../../../data/site-copy.json'
import { adminData } from './adminData'
import { adminOrg } from './adminOrg'

export const zh = {
  home: copy.zh.home,
  browse: copy.zh.browse,
  detail: copy.zh.detail,
  common: copy.zh.common,
  characters: copy.zh.characters,
  shell: copy.zh.shell,
  stats: copy.zh.stats,
  lib: copy.zh.lib,
  storylines: copy.zh.storylines,
  about: copy.zh.about,
  adminData: __APP_MODE__ === 'public' ? null : adminData,
  adminOrg: __APP_MODE__ === 'public' ? null : adminOrg,
}

export type Messages = typeof zh
