const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const root = join(__dirname, '..');
const source = readFileSync(join(root, 'local-ai.js'), 'utf8');
const projects = require('../data/projects.json').projects.map(project => ({
  text: project.description, project
}));

function load(fetch, LanguageModel) {
  return runInNewContext(source + '\nportfolioAI;', {fetch, AbortSignal, LanguageModel});
}

test('search loads the bundled model once and keeps queries local', async () => {
  const requests = [];
  const ai = load(file => {
    requests.push(file);
    return new Response(readFileSync(join(root, file)));
  });
  assert.equal(requests.length, 0);
  const rank = await ai.ranker();
  assert.equal(rank, await ai.ranker());
  for (const [query, title] of [
    ['What can I cook with pantry ingredients?', 'MealFinder (iOS)'],
    ['Student maintenance ticket for a broken light', 'Project Clean'],
    ['Keep track of my dog’s health', 'Companion Care'],
    ['Calculate pizza prices in a shopping cart', 'Cravers Pizza']
  ]) {
    const first = rank(query, projects)[0];
    assert.equal(first.project.title, title);
    assert.equal(first.text, first.project.description);
  }
  assert.deepEqual(requests, ['vendor/tokens.json','vendor/potion.bin']);
  assert.equal(await ai.availability(), 'unavailable');
});

test('corrupt vectors are rejected and a later query retries', async () => {
  let broken = true;
  const ai = load(file => new Response(broken && file.endsWith('.bin')
    ? 'invalid' : readFileSync(join(root, file))));
  await assert.rejects(ai.ranker(), /Invalid embedding data/);
  broken = false;
  assert.equal(typeof await ai.ranker(), 'function');
});

test('optional browser sessions are released even if generation fails', async () => {
  let released = false;
  const ai = load(undefined, {create:async () => ({
    prompt:async () => {throw new Error('interrupted');},
    destroy:() => {released = true;}
  })});
  await assert.rejects(ai.generate('What did David build?', [], []), /interrupted/);
  assert.equal(released, true);
});
