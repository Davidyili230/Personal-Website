import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createService, faults, keywords, retrieve } from '../lab-core.mjs';

for (const fault of Object.keys(faults)) {
  test(fault + ' saves exactly one report after recovery', async () => {
    const service = createService(fault,async()=>{});
    const submit = () => service.submit({id:'R1'},()=>{});
    const status = await submit();
    assert.equal(status, {ok:'done',latency:'retry',outage:'offline',api:'retry'}[fault]);
    assert.equal(service.count(), ['ok','latency'].includes(fault) ? 1 : 0);
    if(status==='offline'){
      assert.equal(await submit(),'offline');
      service.restore();
    }
    assert.equal(await submit(),'done');
    assert.equal(service.count(),1);
  });
}
test('retrieval can abstain when evidence is missing', () => {
  const docs = [{text:'A school repair ticket'}];
  assert.equal(keywords('Which app tracks horses?',docs),null);
  assert.equal(keywords('school repair',docs).text,docs[0].text);
  assert.equal(retrieve('unknown',docs,()=>[{similarity:.48}]),null);
});
