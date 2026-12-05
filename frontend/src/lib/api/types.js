/**
 * @typedef {Object} ProfessorCard   // مطابق api-contract-v0.2، بخش ۳
 * @property {string} id
 * @property {string} slug
 * @property {string} fullName
 * @property {{ key: string, label: string }} rank
 * @property {{ id: string, name: string }} faculty
 * @property {{ id: string, name: string }} department
 * @property {string|null} avatarUrl
 * @property {string[]} interests
 * @property {{ articlesCount: number|null, citationsCount: number|null }} stats   // عدد خام، نه رشته
 * @property {boolean} acceptingStudents
 * @property {string|null} badgeText
 * @property {string|null} roomLabel
 * @property {string} themeColor
 * @property {string} url
 */

/**
 * @template T
 * @typedef {Object} Paginated
 * @property {T[]} items
 * @property {number} page
 * @property {number} pageSize
 * @property {number} total
 */


/**
 * @typedef {Object} Block        // قرارداد v0.2، بخش ۴
 * @property {string} id
 * @property {string} type        // heading | rich_text | education_list | ...
 * @property {Object} data
 */

/**
 * @typedef {Object} PublicProfile   // قرارداد v0.2، بخش ۴
 * @property {string} id
 * @property {string} slug
 * @property {string} subdomain
 * @property {"fa"|"en"} locale
 * @property {string[]} availableLocales
 * @property {boolean} fallbackUsed
 * @property {number} schemaVersion
 * @property {number} versionNo
 * @property {string} publishedAt
 * @property {{ title: string, description: string, noindex: boolean, canonicalUrl: string }} seo
 * @property {{ fullName: string, rank: {key: string, label: string}, faculty: {id: string, name: string},
 *   department: {id: string, name: string}, positionTitle: string|null, summary: string, avatarUrl: string|null }} identity
 * @property {{ templateKey: string, primaryColor: string, secondaryColor: string, fontKey: string }} theme
 * @property {Object} contact
 * @property {{ articlesCount: number|null, citationsCount: number|null, hIndex: number|null }} stats
 * @property {{ key: string, title: string, order: number, blocks: Block[] }[]} menus
 * @property {Block[]} sidebar
 * @property {{ value: boolean, text: string|null }} acceptingStudents
 */

/**
 * @typedef {Object} Me   // قرارداد v0.3، GET /me
 * @property {string} id
 * @property {string} displayName
 * @property {string} email
 * @property {string|null} professorId
 * @property {{ id: string, name: string, scope: { type: string, id?: string, name?: string } }[]} roles
 * @property {{ code: string, scope: { type: string, id?: string } }[]} permissions
 */

/**
 * @typedef {Object} LanguagePolicy   // قرارداد v0.3، بخش ۵.۴
 * @property {string[]} supportedLocales
 * @property {string} defaultLocale
 * @property {string[]} requiredForPublish
 */


/**
 * @typedef {{ fa: string, en: string }} LocalizedText   // "" یعنی وارد نشده
 *
 * @typedef {Object} ProfileDocument   // قرارداد v0.3، بخش ۵.۱ و ۵.۲
 * @property {number} schemaVersion
 * @property {{ fullName: LocalizedText, positionTitle: LocalizedText, summary: LocalizedText,
 *   interests: { fa: string[], en: string[] }, avatarMediaId: string|null }} identity
 * @property {Object} contact
 * @property {{ templateKey: string, primaryColor: string, secondaryColor: string, fontKey: string }} theme
 * @property {{ value: boolean, text: LocalizedText }} acceptingStudents
 * @property {{ key: string, order: number, title: LocalizedText, blocks: Object[] }[]} menus
 * @property {Object[]} sidebar
 */

export {};