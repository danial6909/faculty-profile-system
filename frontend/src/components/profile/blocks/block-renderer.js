import { User, GraduationCap, BookMarked, Library, Images, Sparkles } from "lucide-react";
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
import BlockInserter from "../editing/block-inserter";
import { AnimatedItem, AnimatedItems } from "../editing/animated";
import Reveal from "../reveal";
import InterestChips from "../interest-chips";

const SOON_NOTE = "ویرایش این بلوک به‌زودی اضافه می‌شود.";

// نوع بلوک (طبق قرارداد) → کامپوننت. editable=false: هنوز ویرایش درجا ندارد
const BLOCKS = {
  heading: { component: HeadingBlock, editable: true },
  rich_text: { component: RichTextBlock, editable: true },
  education_list: { component: EducationListBlock, editable: true },
  executive_roles_list: { component: ExecutiveRolesBlock, editable: true },
  teaching_list: { component: TeachingListBlock, editable: true },
  publication_list: {
    component: PublicationListBlock,
    editable: true,
    note: "مقالات از بخش «مقالات و انتشارات» مدیریت می‌شوند.",
  },
  gallery: { component: GalleryBlock, editable: false },
};

export default function BlockRenderer({ block, icon }) {
  const entry = BLOCKS[block.type];
  if (!entry) return null; // نوع ناشناخته: طبق قرارداد نادیده گرفته می‌شود

  const Component = entry.component;
  return (
    <BlockFrame blockId={block.id} note={entry.note ?? (entry.editable ? null : SOON_NOTE)}>
      <Component data={block.data} blockId={block.id} icon={icon} />
    </BlockFrame>
  );
}

// فهرست ساده (سایدبار)
export function BlockList({ blocks }) {
  return (
    <AnimatedItems className="flex flex-col gap-5">
      {blocks.map((block) => (
        <AnimatedItem key={block.id}>
          <BlockRenderer block={block} />
        </AnimatedItem>
      ))}
    </AnimatedItems>
  );
}

// ---- بخش‌بندی: هر عنوان سطح ۲ یک کارت جدید شروع می‌کند ----
const GROUP_ICONS = {
  rich_text: User,
  education_list: GraduationCap,
  executive_roles_list: GraduationCap,
  teaching_list: BookMarked,
  publication_list: Library,
  gallery: Images,
};

function groupBlocks(blocks) {
  const groups = [];
  let current = null;
  for (const block of blocks) {
    const startsNew = block.type === "heading" && (block.data.level ?? 2) !== 3;
    if (startsNew || !current) {
      current = { blocks: [] };
      groups.push(current);
    }
    current.blocks.push(block);
  }
  return groups;
}

// آیکن کارت از نوع محتوایش (اولین بلوکِ غیرعنوان) انتخاب می‌شود
const iconFor = (group) => GROUP_ICONS[group.blocks.find((b) => b.type !== "heading")?.type] ?? Sparkles;

export function SectionedBlocks({ blocks, scope, interests }) {
  const groups = groupBlocks(blocks);

  return (
    <div className="flex flex-col gap-6">
      <AnimatedItems className="flex flex-col gap-6">
        {groups.map((group, i) => (
          <AnimatedItem key={group.blocks[0].id}>
            <Reveal>
              <section className="profile-card">
                <AnimatedItems className="flex flex-col gap-5">
                  {group.blocks.map((block) => (
                    <AnimatedItem key={block.id}>
                      <BlockRenderer block={block} icon={iconFor(group)} />
                    </AnimatedItem>
                  ))}
                </AnimatedItems>
                {i === 0 && <InterestChips interests={interests} />}
              </section>
            </Reveal>
          </AnimatedItem>
        ))}
      </AnimatedItems>

      {groups.length === 0 && <InterestChips interests={interests} standalone />}

      {/* فقط در پنل دیده می‌شود */}
      <BlockInserter scope={scope} />
    </div>
  );
}