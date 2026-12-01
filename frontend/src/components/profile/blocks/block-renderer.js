import RichTextBlock from "./rich-text";
import {
  HeadingBlock,
  EducationListBlock,
  ExecutiveRolesBlock,
  TeachingListBlock,
  PublicationListBlock,
  GalleryBlock,
} from "./block-types";

// نوع بلوک (طبق قرارداد) → کامپوننت. بلوک‌های دیگر (image, link, button, ...) بعداً اضافه می‌شوند.
const BLOCKS = {
  heading: HeadingBlock,
  rich_text: RichTextBlock,
  education_list: EducationListBlock,
  executive_roles_list: ExecutiveRolesBlock,
  teaching_list: TeachingListBlock,
  publication_list: PublicationListBlock,
  gallery: GalleryBlock,
};

export default function BlockRenderer({ block }) {
  const Component = BLOCKS[block.type];
  if (!Component) return null; // نوع ناشناخته: طبق قرارداد نادیده گرفته می‌شود، خطا نمی‌دهد
  // data-block-id: برای «کلیک روی پیش‌نمایش و ویرایش همان بخش» در فاز پنل
  return (
    <div data-block-id={block.id}>
      <Component data={block.data} />
    </div>
  );
}

export function BlockList({ blocks }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}