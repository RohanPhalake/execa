import assert from 'node:assert/strict';
import {PassThrough} from 'node:stream';
import test from 'node:test';
import {incrementMaxListeners} from '../../lib/utils/max-listeners.js';

const testIncrementMaxListeners = (changedMaxListeners, expectedMaxListeners) => {
	const eventEmitter = new PassThrough();
	const controller = new AbortController();
	incrementMaxListeners(eventEmitter, 5, controller.signal);
	assert.equal(eventEmitter.getMaxListeners(), 15);

	if (changedMaxListeners !== undefined) {
		eventEmitter.setMaxListeners(changedMaxListeners);
	}

	controller.abort();
	assert.equal(eventEmitter.getMaxListeners(), expectedMaxListeners);
};

test('incrementMaxListeners() restores the previous limit on abort', () => {
	testIncrementMaxListeners(undefined, 10);
});

test('incrementMaxListeners() keeps an unlimited limit set before abort', () => {
	testIncrementMaxListeners(0, 0);
	testIncrementMaxListeners(Infinity, Infinity);
});

test('incrementMaxListeners() does not throw when the limit is lowered before abort', () => {
	testIncrementMaxListeners(3, 1);
});
