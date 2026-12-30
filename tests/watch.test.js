const loadPage = require('./load-page');
loadPage('watch.html', '?id=v001');

test('watch page loads video data for known id and opens the selected player', () => {
  const video = window.videos.find((item) => item.id === 'v001');
  expect(document.getElementById('video-title')).toHaveTextContent(video.title);
  expect(document.querySelector('#suggested-list a[href="watch.html?id=v001"]')).toBeNull();
  expect(window.library.history()[0]).toEqual(video);
  document.querySelector('.play-button').click();
  expect(document.querySelector('iframe').src).toContain('youtube.com/embed/WWXLD8vT2_4');
});

test('watch actions update the same library keys used in the feed', () => {
  document.getElementById('like-button').click();
  document.getElementById('save-button').click();
  document.getElementById('subscribe-button').click();
  expect(localStorage.getItem('liked:v001')).toBe('1');
  expect(localStorage.getItem('saved:v001')).toBe('1');
  expect(window.library.subscriptions().some((item) => item.author === 'Solomon Alemu')).toBe(
    false
  );
});

test('comments persist as text without interpreting markup', () => {
  const input = document.getElementById('comment-input');
  input.value = '<b>My comment</b>';
  input.dispatchEvent(new Event('input'));
  document.querySelector('#comment-form [type="submit"]').click();
  const comments = document.getElementById('comments-list');
  expect(comments).toHaveTextContent('<b>My comment</b>');
  expect(comments.querySelector('b')).toBeNull();
  expect(window.library.readList('comments:v001')[0].text).toBe('<b>My comment</b>');
});

test('liking and disliking a video are mutually exclusive', () => {
  const like = document.getElementById('like-button');
  const dislike = document.getElementById('dislike-button');
  dislike.click();
  expect(like).toHaveAttribute('aria-pressed', 'false');
  expect(dislike).toHaveAttribute('aria-pressed', 'true');
  like.click();
  expect(like).toHaveAttribute('aria-pressed', 'true');
  expect(dislike).toHaveAttribute('aria-pressed', 'false');
});

test('the mobile description can expand and collapse without replacing the player', () => {
  const player = document.getElementById('video-player').firstElementChild;
  const button = document.querySelector('.details-toggle');
  expect(button).toHaveTextContent('Solomon Alemu');
  button.click();
  expect(button).toHaveAttribute('aria-expanded', 'true');
  button.click();
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(document.getElementById('video-player').firstElementChild).toBe(player);
});

test('the comments sheet uses the existing form and preserves a draft when dismissed', () => {
  const input = document.getElementById('comment-input');
  const preview = document.querySelector('.comments-preview');
  preview.click();
  const sheet = document.querySelector('.comments-dialog');
  expect(sheet).toContainElement(input);
  input.value = 'Draft';
  sheet.close();
  expect(document.querySelector('.watch-details')).toContainElement(input);
  preview.click();
  expect(document.querySelector('.comments-dialog textarea')).toHaveValue('Draft');
  document.querySelector('.comments-dialog').close();
});
