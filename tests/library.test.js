const video = {
  id: 'local-1',
  title: '<script>Added video</script>',
  href: 'https://youtu.be/WWXLD8vT2_4',
  thumbnail: 'thumbnails/thumbnail-1.webp',
  author: 'Your channel',
  channelImage: 'channel-pictures/mychannel.png',
};
localStorage.setItem('addedVideos', JSON.stringify([video]));
require('./load-page')('watch.html', '?id=local-1');

test('added videos are available on the watch page after navigation', () => {
  expect(document.getElementById('video-title')).toHaveTextContent(video.title);
  expect(document.querySelector('#video-title script')).toBeNull();
  document.querySelector('.play-button').click();
  expect(document.querySelector('iframe').src).toContain('youtube.com/embed/WWXLD8vT2_4');
});
