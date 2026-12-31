// সব লেখা ও ছবি এই একটা ফাইল থেকেই বদলাও
export const content = {
  startYear: 2024,
  herName: 'Mishu Moon',
  nameLine: 'আমার আকাশের চাঁদ',
  letterAudio: 'audio/letter.mp3',
  password: '2024',
  countdownTarget: '2027-01-01T00:00:00+06:00',
  gateNote: 'আমাদের গল্পের শুরু কোন বছরে? সেই বছরটাই লিখে প্রবেশ করো।',
  // ২ বার ভুল হলে দেখাবে; ফাঁকা থাকলে কিছুই দেখাবে না। উদাহরণ: 'যে বছর আমাদের প্রথম কথা হয়'
  gateHint: '',
  skipLabel: 'এড়িয়ে যাও',
  musicHint: 'গান চালাও 🎵',
  loadingLabel: 'তোমার আকাশ সাজছে…',
  // ১২টার পরে খুলবে; ফাঁকা থাকলে সাইটে দেখাবে না। প্রতিটা অনুচ্ছেদ আলাদা করে লেখো।
  // উদাহরণ: ['নতুন বছরের প্রথম কথাটা তোমাকেই বলতে চাই।', 'আরেকটা অনুচ্ছেদ…']
  midnightLetter: [] as string[],
  midnightLetterLabel: '১২টার গোপন চিঠি',
  replayLabel: 'মুহূর্তটা আবার দেখো',
  closeLabel: 'আমাদের পাতায় ফিরে যাও',
  muteLabel: 'সাউন্ড ইফেক্ট বন্ধ বা চালু করো',
  // উল্কা ছুঁলে একটা করে ভেসে উঠবে; চাইলে নিজের মতো বদলাও
  wishes: [
    'তোমার নতুন বছরটা হাসিতে ভরে থাকুক।',
    'যা যা মনে মনে চাও, সব যেন ধীরে ধীরে সত্যি হয়।',
    'প্রতিটা সকাল তোমার জন্য নতুন আলো নিয়ে আসুক।',
    'তোমার মনটা সবসময় হালকা আর শান্ত থাকুক।',
    'তোমার স্বপ্নগুলো এই বছর ডানা মেলুক।',
  ],
  meteorLabel: 'উল্কাটা ছুঁয়ে দাও',
  gateError: 'উঁহু, এই বছরটা নয়। আরেকবার মনে করে দেখো…',
  heading: 'Happy New Year 2027',
  heroLines: ['A little world, created just for you.', 'Some people make ordinary moments feel extraordinary.'],
  letterTitle: 'To My Mishu Moon',
  letter: [
    'There are some feelings that words can never fully express, but I still wanted to try.',
    'নতুন বছর শুরুর আগে শুধু এটুকু জানাতে চাই, তুমি আমার কাছে খুব বিশেষ একজন।',
    'তোমার হাসিটা যেন সারা বছর এমনই থাকে।',
  ],
  signature: 'Yours, always',
  // date বা note ভরলে ফোনে ছবি ছুঁলে উল্টে দেখাবে; ফাঁকা থাকলে কিছুই দেখাবে না।
  // উদাহরণ: date: '১২ মার্চ ২০২৫', note: 'সেদিন তুমি খুব হাসছিলে।'
  photos: [
    { src: 'images/memory-01.webp', alt: 'আমাদের স্মৃতি 1', caption: 'একটি প্রিয় মুহূর্ত', date: '', note: '' },
    { src: 'images/memory-02.webp', alt: 'আমাদের স্মৃতি 2', caption: 'তোমার হাসি', date: '', note: '' },
    { src: 'images/memory-03.webp', alt: 'আমাদের স্মৃতি 3', caption: 'আমাদের দিন', date: '', note: '' },
    { src: 'images/memory-04.webp', alt: 'আমাদের স্মৃতি 4', caption: 'মনে রাখার মতো', date: '', note: '' },
    { src: 'images/memory-05.webp', alt: 'আমাদের স্মৃতি 5', caption: 'আরও অনেক বাকি', date: '', note: '' },
  ],
  stackHint: 'ছবিগুলো একটা একটা করে সরিয়ে দেখো, ছুঁয়েও দেখো।',
  boardHint: 'ছবিগুলো টেনে নিজের মতো সাজাও। ছুঁলে বড় হয়ে খুলবে।',
  cinemaLabel: 'সিনেমার মতো দেখো',
  zoomLabel: 'বড় করে দেখো',
  // letter.mp3-তে কোন লাইন কত সেকেন্ডে শুরু হয়। ক্রম: শিরোনাম, চিঠির প্রতিটা বাক্য, স্বাক্ষর (এখন মোট ৫টা)।
  // উদাহরণ: [0, 2.5, 9, 16, 21]। ফাঁকা থাকলে বা সংখ্যা না মিললে highlight আন্দাজে চলবে।
  letterCues: [] as number[],
  reasons: [
    ['Your Beautiful Smile', 'তোমার হাসি দেখলে খারাপ দিনও ভালো হয়ে যায়।'],
    ['Your Kind Heart', 'তুমি যেভাবে অন্যের কথা ভাবো, সেটা সত্যিই সুন্দর।'],
    ['Your Beautiful Soul', 'তোমার ভেতরের মানুষটা আরও বেশি সুন্দর।'],
    ['The Little Things You Do', 'তোমার ছোট ছোট যত্নগুলো অনেক বড় হয়ে থাকে।'],
    ['The Happiness You Bring', 'তুমি পাশে থাকলে সাধারণ সময়ও আনন্দের হয়।'],
  ],
  finalWish: 'May this year bring you everything your heart quietly wishes for.',
  finalNote: 'তোমার নতুন বছরটা আলো, হাসি আর শান্তিতে ভরে উঠুক।',
};
