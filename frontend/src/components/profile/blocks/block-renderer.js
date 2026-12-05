import RichTextBlock from "./rich-text";
import {
  HeadingBlock,
  EducationListBlock,
  ExecutiveRolesBlock,
  TeachingListBlock,
  PublicationListBlock,
  GalleryBlock,
} from "./block-types";
import BlockFrame from "../editing/block-frame";

const SOON_NOTE = "ویرایش این بلوک به‌زودی اضافه می‌شود.";

// نوع بلوک (طبق قرارداد) → کامپوننت. editable=false: هنوز ویرایش درجا ندارد
const BLOCKS = {
  heading: { component: HeadingBlock, editable: true },
  rich_text: { component: RichTextBlock, editable: true },
  publication_list: { component: PublicationListBlock, editable: true, note: "مقالات از بخش «مقالات و انتشارات» مدیریت می‌شوند." },
  education_list: { component: EducationListBlock, editable: false },
  executive_roles_list: { component: ExecutiveRolesBlock, editable: false },
  teaching_list: { component: TeachingListBlock, editable: false },
  gallery: { component: GalleryBlock, editable: false },
};

export default function BlockRenderer({ block }) {
  const entry = BLOCKS[block.type];
  if (!entry) return null; // نوع ناشناخته: طبق قرارداد نادیده گرفته می‌شود

  const Component = entry.component;
  return (
    <BlockFrame blockId={block.id} note={entry.note ?? (entry.editable ? null : SOON_NOTE)}>
      <Component data={block.data} blockId={block.id} />
    </BlockFrame>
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