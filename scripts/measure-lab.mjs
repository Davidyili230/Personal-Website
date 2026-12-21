// Run from the site root against a local HTTP preview.
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const url = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
if(!['localhost','127.0.0.1'].includes(url.hostname))throw Error('Use a local preview');
const executablePath = process.env.CHROME_PATH || chromium.executablePath();
const chrome = await launch({chromePath:executablePath,chromeFlags:['--headless','--disable-dev-shm-usage']});
let result;
try {
  const {lhr} = await lighthouse(url.href,{port:chrome.port,onlyCategories:['performance'],logLevel:'error'});
  console.log(['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift'].map(id=>[id,lhr.audits[id]?.displayValue]));
  if(lhr.runtimeError || lhr.categories.performance.score==null)throw Error('Lighthouse failed');
  result = {performance:Math.round(lhr.categories.performance.score*100),version:lhr.lighthouseVersion};
} finally { await chrome.kill(); }

const browser=await chromium.launch({executablePath});
try {
  const context=await browser.newContext();
  const page=await context.newPage();
  await page.goto(url.href);
  await page.waitForSelector('.project-body');
  const report=await new AxeBuilder({page}).analyze();
  result.violations=report.violations.length;
  result.passes=report.passes.length;
  result.axe=report.testEngine.version;
} finally { await browser.close(); }

const tests=spawnSync(process.execPath,['--test','--test-reporter=tap'],{encoding:'utf8'});
const count = label => Number(tests.stdout.match(new RegExp('^# '+label+' (\\d+)','m'))?.[1]);
result.passed=count('pass');
result.failed=count('fail');
if(!Number.isFinite(result.passed+result.failed)||!result.passed&&!result.failed)throw Error('Test output missing');
result.at=Date.now();
const file='data/quality.json';
const history=existsSync(file)?JSON.parse(readFileSync(file)):[];
writeFileSync(file,JSON.stringify([...history.slice(-19),result],null,2)+'\n');
console.log(result);
process.exitCode=tests.status;
