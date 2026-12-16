const owner = "Alireza Rezaei";
const base = {
  titleEn: null, volume: null, issue: null, pages: null, url: null, abstract: null,
  openAccess: false, fileId: null, status: "published", deletedAt: null,
  createdAt: "2026-11-01T00:00:00Z", updatedAt: "2026-11-01T00:00:00Z",  live: true, proposal: null,
};
const authors = [{ name: owner, isOwner: true }];

const SEED = [
  { id: "pub_1", title: "A Study on Neural Networks Applications", venue: "IEEE Transactions", venueType: "journal", year: 2024, doi: "10.1109/example.2024.1001", keywords: ["Neural Networks"], citationsCount: 120, openAccess: true },
  { id: "pub_2", title: "Advances in Computer Vision: A Comprehensive Review", venue: "Elsevier Journal", venueType: "journal", year: 2023, doi: "10.1109/example.2023.1002", keywords: ["Computer Vision"], citationsCount: 80 },
  { id: "pub_3", title: "A Study on Deep Learning Applications", venue: "Springer Nature", venueType: "journal", year: 2022, doi: "10.1109/example.2022.1003", keywords: ["Deep Learning"], citationsCount: 45, openAccess: true },
  { id: "pub_4", title: "Efficient Vision Transformers for Edge Devices", venue: "CVPR Workshops", venueType: "conference", year: 2022, doi: "10.1109/example.2022.1004", keywords: ["Vision Transformers"], citationsCount: 30 },
  { id: "pub_5", title: "Neural Architecture Search: A Survey", venue: "ACM Computing Surveys", venueType: "journal", year: 2021, doi: "10.1109/example.2021.1005", keywords: ["NAS"], citationsCount: 95 },
  { id: "pub_6", title: "یادگیری عمیق برای تشخیص تصویر", venue: "مجله‌ی مهندسی کامپیوتر ایران", venueType: "journal", year: 2020, doi: null, keywords: ["یادگیری عمیق"], citationsCount: null },
].map((p) => ({ ...base, authors, ...p }));

// Mock: در حافظه‌ی پروسه‌ی سرور (با ری‌استارت به حالت اول برمی‌گردد)
export function getPubStore() {
  return (globalThis.__mockPubStore ??= { seq: SEED.length, items: structuredClone(SEED) });
}