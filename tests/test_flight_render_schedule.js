import assert from 'node:assert/strict';
globalThis.window = { location: { search: '' } };
const { CesiumWorld } = await import('../src/cesium-world.js');
const world = Object.create(CesiumWorld.prototype);
const overlays = {show: true};
const path = {}, aircraft = {};
let rendered = 0, resized = 0;
Object.assign(world, {
    skipCollisionOverlays: true,
    _flightPathEntity: path,
    aircraftEntities: [aircraft],
    viewer: {
        entities: {values: [path, aircraft]},
        dataSourceDisplay: {defaultDataSource: {_primitives: overlays}},
        resize() { resized++; },
        render() { rendered++; },
        useDefaultRenderLoop: true,
    },
});
assert.equal(world.withCollisionGeometry(() => overlays.show), false);
assert.equal(overlays.show, true);
assert.throws(() => world.withCollisionGeometry(() => { throw Error('probe'); }), /probe/);
assert.equal(overlays.show, true);
world.viewer.entities.values.push({});
assert.equal(world.withCollisionGeometry(() => overlays.show), true);
world.viewer.entities.values.pop();
overlays.show = false;
world.withCollisionGeometry(() => null);
assert.equal(overlays.show, false);
delete world.viewer.dataSourceDisplay;
assert.equal(world.withCollisionGeometry(() => 42), 42);

world.setScheduledRendering(true);
assert.equal(world.viewer.useDefaultRenderLoop, false);
for (let frame = 0; frame < 120; frame++) world.renderFlightFrame(frame * 1000 / 60);
assert.equal(rendered, 60);
world.renderFlightFrame(2500);
assert.equal(rendered, 61);
assert.equal(resized, rendered);
world.setScheduledRendering(false);
world.renderFlightFrame(2700);
assert.equal(rendered, 61);
assert.equal(world.viewer.useDefaultRenderLoop, true);

world.setScheduledRendering(true);
world.viewer.render = () => { throw Error('frame'); };
assert.throws(() => world.renderFlightFrame(3000), /frame/);
assert.equal(world.viewer.useDefaultRenderLoop, true);
console.log('Flight rendering and collision isolation passed');
