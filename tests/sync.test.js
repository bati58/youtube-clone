/* eslint-env node, jest */
/** @jest-environment jsdom */
require('./load-page')('index.html');

beforeEach(() => {
  global.fetch = jest.fn();
});

test('pushVideosToGitHub creates or updates file', async () => {
  // simulate GET returning 404 (file missing), and PUT returns 201
  global.fetch
    .mockResolvedValueOnce({ status: 404 })
    .mockResolvedValueOnce({ status: 201, json: async () => ({ content: { sha: 'abc' } }) });

  const token = 'fake-token';
  const fn = window.pushVideosToGitHub;

  // call internal helper
  const res = await fn(token, {
    owner: 'bati58',
    repo: 'youtube.com-clone',
    path: 'data/videos.json',
  });
  expect(res).toBe(true);

  expect(global.fetch).toHaveBeenCalledTimes(2);
  const putCall = global.fetch.mock.calls[1];
  const url = putCall[0];
  const options = putCall[1];
  expect(url).toContain('/repos/bati58/youtube.com-clone/contents/data/videos.json');
  expect(options.method).toBe('PUT');
  const body = JSON.parse(options.body);
  expect(body).toHaveProperty('message');
  expect(body).toHaveProperty('content');
});
