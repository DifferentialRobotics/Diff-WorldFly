import assert from 'node:assert/strict';
import { t, progressText } from '../src/ui-language.js';

globalThis.document = { documentElement: { lang: 'en' } };
const scan = 'Preloading 400 m collision tiles scan (9/30; queue 18/0)...';
const camera = 'Waiting for first-person flight view tiles (2/3)...';
assert.equal(t('Settings'), 'Settings');
assert.equal(progressText(scan), 'Scanning collision data within 400 m · 9/30');
assert.match(progressText(camera), /Attempt 2\/3/);
document.documentElement.lang = 'zh-CN';
assert.equal(t('Heading up'), '机头朝上');
assert.equal(t('Insufficient clearance. Minimum height (m) 208'), '净空不足，建议最低高度（米） 208');
assert.equal(t('planning · stale'), '规划中 · 已过期');
assert.equal(t('RGB CAPTURING 4/6'), 'RGB 采集中 4/6');
assert.equal(progressText(scan), '扫描起飞点周围 400 m 的碰撞数据 · 9/30');
assert.match(progressText(camera), /第一人称.*第 2\/3 次/);
assert.equal(t('DA360'), 'DA360');
