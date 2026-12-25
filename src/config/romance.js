// 定制入口：改完此文件并重新发布，她打开链接就能看到新内容。
// 照片：public/photos/memory-01.jpg → image: 'photos/memory-01.jpg'。
// 录音：public/audio/voice/for-you.wav → voice: 'audio/voice/for-you.wav'。
// 路径不写 public/，不以 / 开头；文件名和扩展名的大小写必须一致。
// image / voice 留空会隐藏对应素材；只把文件放进文件夹，不会自动加入页面。
import { ALBUM } from './album.js';
export const ROMANCE = {
  recipient: '亲爱的你',
  sender: '想陪你过冬的人',
  title: '把整个冬天，送给你',
  since: '', // 例：2024-05-20。留空不显示天数。
  voice: 'audio/voice/for-you.wav', // 清空为 '' 可关闭录音入口。
  demoAssets: true, // 换成真实照片和录音后设为 false，隐藏“示例素材”标签。
  albumEnabled: true, // false：整本相册关闭；其他礼物仍可使用。
  photoLimit: 10, // 展示上限，页面也可自行勾选任意数量（包括 0 张）。
  reasons: ['想把日常的小事，也认真讲给你听。', '想陪你慢慢走，去看没见过的风景。', '想让你的每个冬天，都有人惦记。', '想把下一次见面，安排得更早一点。', '因为是你，平凡的日子也会发光。'],
  // 每项 enabled: false 可停用该张。id 保持不变，换图片时不用修改 id。
  // date 是自由填写的展示文字。image 留空可只保留故事卡片。
  memories: [
    { id: 'cafe', enabled: true, title: '热可可的温度', date: '想和你一起的小日常', image: 'photos/memory-01.jpg', text: '窗外下着雪，手里捧着热可可。想听你慢慢讲，今天发生的每一件小事。' },
    { id: 'rain', enabled: true, title: '同一把伞下', date: '下雨的日子，也很浪漫', image: 'photos/memory-02.jpg', text: '如果突然下雨，就把伞往你那边挪一点。回家的路，可以一起慢慢走。' },
    { id: 'snow', enabled: true, title: '一起等一场雪', date: '留给冬天的约定', image: 'photos/memory-03.jpg', text: '想和你堆一个不太像样的雪人，再把冻红的手，放进暖乎乎的口袋。' },
    { id: 'sea', enabled: true, title: '日落与海风', date: '下次去看海吧', image: 'photos/memory-04.jpg', text: '想把忙碌暂时放下，和你去海边。看太阳一点点落下，也不急着说话。' },
    { id: 'train', enabled: true, title: '靠近一点的旅途', date: '目的地，可以慢慢选', image: 'photos/memory-05.jpg', text: '车窗外的风景一直在变。如果身旁坐着你，好像哪里都值得出发。' },
    { id: 'dinner', enabled: true, title: '一起好好吃饭', date: '今天也要热乎乎', image: 'photos/memory-06.jpg', text: '一顿冒着热气的晚饭，几句没什么大不了的闲话。这样的普通日子，我也很想珍惜。' },
    { id: 'cinema', enabled: true, title: '电影散场以后', date: '下一场，听你的', image: 'photos/memory-07.jpg', text: '电影可以你来选，爆米花也分你一大半。散场以后，还想和你走很长一段路。' },
    { id: 'flowers', enabled: true, title: '不等节日的花', date: '喜欢你，不需要理由', image: 'photos/memory-08.jpg', text: '想送花的时候就送花。不是为了某个特别的日子，是想让平常的一天，也有一点惊喜。' },
    { id: 'christmas', enabled: true, title: '我们的圣诞树', date: '这个冬天，有你就很暖', image: 'photos/memory-09.jpg', text: '一颗星星，一盏小灯。想和你把家里布置得暖一点，也把接下来的日子过得认真一点。' },
    { id: 'stars', enabled: true, title: '把愿望交给星星', date: '故事还会继续', image: 'photos/memory-10.jpg', text: '如果今晚恰好有流星，就许一个不贪心的愿望：下一次抬头看星星的时候，你也在。' },
  ],
  letter: ['亲爱的你：', '想送你一棵不会枯萎的圣诞树，把想说的话藏在每一颗星星里。', '愿你忙的时候有人惦记，累的时候可以安心休息。不必每天都闪闪发光，你已经是很珍贵的你。', '这个冬天，想和你吃热乎乎的饭，走慢一点的路，把普通的一天也过得值得记住。', '圣诞快乐。下一次见面，想先给你一个大大的拥抱。'],
  dates: ['一起吃一顿热乎乎的火锅', '看一场你选的电影', '牵手散步，买一杯热饮', '找个周末，去看看新风景'],
  finale: '这个冬天，有你就很暖',
};
if (Array.isArray(ALBUM)) ROMANCE.memories = ALBUM;
