const L = (fa, en = "") => ({ fa, en }); // LocalizedText

// کمکی‌های سند Tiptap
const paragraph = (value) => ({ type: "paragraph", content: [{ type: "text", text: value }] });
const bulletList = (items) => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
});
const doc = (...content) => ({ type: "doc", content });

// عمداً دو مورد ترجمه‌ی انگلیسی ندارد تا هشدارها را ببینی:
// ۱) عنوان منوی «دروس»  ۲) دانشگاهِ مدرک سوم
export function createMockDocument() {
  return {
    schemaVersion: 2,
    identity: {
      fullName: L("دکتر علیرضا رضایی", "Dr. Alireza Rezaei"),
      positionTitle: L("مدیر آزمایشگاه هوش مصنوعی و رباتیک", "Director, AI & Robotics Lab"),
      summary: L(
        "پژوهشگر ارشد در حوزه‌ی شبکه‌های عصبی، بینایی ماشین و یادگیری عمیق با بیش از ۱۴ سال سابقه‌ی تدریس و پژوهش.",
        "Senior researcher in neural networks, computer vision and deep learning with over 14 years of teaching and research.",
      ),
      interests: {
        fa: ["شبکه‌های عصبی", "بینایی ماشین", "یادگیری عمیق"],
        en: ["Neural Networks", "Computer Vision", "Deep Learning"],
      },
      avatarMediaId: null,
    },
    contact: {
      email: { value: "a-rezaei@example.ac.ir", visibility: "private" },
      phone: { value: "", visibility: "private" },
      officeLabel: L("اتاق ۴۰۸", "Room 408"),
      officeHours: [
        { day: "mon", from: "10:00", to: "12:00" },
        { day: "wed", from: "14:00", to: "16:00" },
      ],
      links: { orcid: "0000-0002-1234-5678", scholar: null, github: null, researchgate: null, website: null },
    },
    theme: { templateKey: "classic", primaryColor: "#D97706", secondaryColor: "#0D9488", fontKey: "vazirmatn" },
    acceptingStudents: {
      value: true,
      text: L("پذیرش فعال دانشجوی کارشناسی ارشد و دکتری", "Actively admitting Master's and PhD students"),
    },
    menus: [
      {
        key: "about",
        order: 1,
        title: L("درباره", "About"),
        blocks: [
          { id: "blk_1", type: "heading", data: { level: 2, text: L("درباره‌ی من", "About me") } },
          {
            id: "blk_2",
            type: "rich_text",
            data: {
              doc: {
                fa: doc(
                  paragraph("پژوهش‌های من بر مدل‌های یادگیری عمیق برای دیدن و درک تصویر تمرکز دارد."),
                  bulletList(["شبکه‌های عصبی", "بینایی ماشین", "یادگیری عمیق"]),
                ),
                en: doc(
                  paragraph("My research focuses on deep learning models for visual perception."),
                  bulletList(["Neural Networks", "Computer Vision", "Deep Learning"]),
                ),
              },
            },
          },
        ],
      },
      {
        key: "education",
        order: 2,
        title: L("سوابق", "Education & roles"),
        blocks: [
          { id: "blk_3", type: "heading", data: { level: 2, text: L("سوابق تحصیلی", "Education") } },
          {
            id: "blk_4",
            type: "education_list",
            data: {
              items: [
                {
                  degree: L("دکتری تخصصی", "Ph.D."),
                  field: L("شبکه‌های عصبی", "Neural Networks"),
                  institution: L("دانشگاه صنعتی شریف", "Sharif University of Technology"),
                  startYear: 2011,
                  endYear: 2015,
                },
                {
                  degree: L("کارشناسی ارشد", "M.Sc."),
                  field: L("بینایی ماشین", "Computer Vision"),
                  institution: L("دانشگاه صنعتی امیرکبیر", "Amirkabir University of Technology"),
                  startYear: 2008,
                  endYear: 2011,
                },
                {
                  degree: L("کارشناسی مهندسی", "B.Sc."),
                  field: L("مهندسی کامپیوتر", "Computer Engineering"),
                  institution: L("دانشگاه صنعتی اصفهان", ""), // ← ترجمه ندارد
                  startYear: 2004,
                  endYear: 2008,
                },
              ],
            },
          },
          { id: "blk_5", type: "heading", data: { level: 2, text: L("سوابق اجرایی", "Executive roles") } },
          {
            id: "blk_6",
            type: "executive_roles_list",
            data: {
              items: [
                {
                  title: L("مدیر گروه هوش مصنوعی و رباتیک", "Head of AI & Robotics Department"),
                  organization: L("دانشکده مهندسی کامپیوتر", "Faculty of Computer Engineering"),
                  startYear: 2021,
                  endYear: null,
                },
              ],
            },
          },
        ],
      },
      {
        key: "teaching",
        order: 3,
        title: L("دروس", ""), // ← ترجمه ندارد
        blocks: [
          { id: "blk_7", type: "heading", data: { level: 2, text: L("دروس تدریس‌شده", "Courses taught") } },
          {
            id: "blk_8",
            type: "teaching_list",
            data: {
              items: [
                {
                  title: L("شبکه‌های عصبی پیشرفته", "Advanced Neural Networks"),
                  level: L("کارشناسی ارشد و دکتری", "Master's & PhD"),
                  term: L("نیم‌سال جاری", "Current term"),
                  institution: L(""),
                },
              ],
            },
          },
        ],
      },
      {
        key: "publications",
        order: 4,
        title: L("مقالات", "Publications"),
        blocks: [
          { id: "blk_9", type: "heading", data: { level: 2, text: L("مقالات برگزیده", "Selected publications") } },
          { id: "blk_10", type: "publication_list", data: { filter: { limit: 10 }, sort: "year" } },
        ],
      },
    ],
    sidebar: [
      { id: "blk_11", type: "heading", data: { level: 3, text: L("دروس جاری", "Current courses") } },
      {
        id: "blk_12",
        type: "teaching_list",
        data: {
          items: [
            {
              title: L("شبکه‌های عصبی پیشرفته", "Advanced Neural Networks"),
              level: L("کارشناسی ارشد و دکتری", "Master's & PhD"),
              term: L("شنبه‌ها ۱۰ تا ۱۲", "Saturdays 10-12"),
              institution: L(""),
            },
          ],
        },
      },
    ],
  };
}

// داده‌ی فقط‌خواندنی: توسط ادمین تعیین می‌شود، نه استاد
export function getMockContext() {
  return {
    slug: "a-rezaei",
    rank: { key: "full", label: L("استاد تمام", "Full Professor") },
    faculty: { id: "computerEngineering", name: L("دانشکده مهندسی کامپیوتر", "Faculty of Computer Engineering") },
    department: { id: "aiRobotics", name: L("گروه هوش مصنوعی و رباتیک", "Department of AI & Robotics") },
    avatarUrl: "https://i.pravatar.cc/240?img=33",
    stats: { articlesCount: 78, citationsCount: 4250, hIndex: null },
    publications: [
      { id: "pub_1", title: "A Study on Neural Networks Applications", venue: "IEEE Transactions", venueType: "journal", year: 2024, doi: "10.1109/EXAMPLE.2024.1001", openAccess: true, citationsCount: 120 },
      { id: "pub_2", title: "Advances in Computer Vision: A Comprehensive Review", venue: "Elsevier Journal", venueType: "journal", year: 2023, doi: "10.1109/EXAMPLE.2023.1002", openAccess: false, citationsCount: 80 },
      { id: "pub_3", title: "A Study on Deep Learning Applications", venue: "Springer Nature", venueType: "journal", year: 2022, doi: "10.1109/EXAMPLE.2022.1003", openAccess: true, citationsCount: 45 },
    ],
  };
}