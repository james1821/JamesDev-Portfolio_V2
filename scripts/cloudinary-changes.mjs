/**
 * The image fields to repoint from ImgBB to Cloudinary, generated from the
 * verified upload mapping. Kept in one file so the dry run, the migration and
 * any future audit all read the same source of truth.
 *
 * Only Firestore-backed records appear here. skills, experience and
 * certifications have no documents in Firestore, so they render from
 * server/utils/seedContent.ts — that file is updated separately.
 */
export const CLOUDINARY_CLOUD = 'hsrrhom1'

const IMG = (v, id) =>
  `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/v${v}/portfolio/images/${id}.png`

export const CHANGES = {
  'config/site': {
    photo: IMG('1796617349', '1796617348-screenshot-2026-06-07-112058'),
  },
  'projects/GiqDO8PCN0bVauQ3zCay': {
    image: IMG('1796617351', '1796617351-screenshot-2026-10-01-122700'),
  },
  'projects/87IdSTJUjeJW3xjIx7WV': {
    image: IMG('1796617352', '1796617352-screenshot-2026-06-10-084335'),
  },
  'projects/Em1HFtcXNAJIz30jua8t': {
    image: IMG('1796617353', '1796617353-screenshot-2026-10-01-133837'),
  },
  'projects/Dt6srDvwl9m3uDiJSNhh': {
    image: IMG('1796617354', '1796617354-screenshot-2024-12-11-141731'),
  },
  'projects/oueYnAJjc4JNcbSwFeDz': {
    image: IMG('1796617355', '1796617355-screenshot-2026-10-01-134059'),
  },
  // Same screenshot as the RentRide project: one upload, two records.
  'currentWork/jf8la0X03FhOZLcu9pYV': {
    image: IMG('1796617351', '1796617351-screenshot-2026-10-01-122700'),
  },
}

/** Cloudinary URL for the Freelance company logo, which lives in the seed. */
export const FREELANCE_LOGO = IMG('1796617356', '1796617356-screenshot-2026-06-09-111001')
