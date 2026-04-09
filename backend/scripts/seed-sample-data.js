import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { seedFoundation } from "./seed-foundation.js";
import {
  AcademicYear,
  Category,
  Comment,
  Idea,
  IdeaAttachment,
  IdeaView,
  IdeaVote,
  Notification,
  Report,
  Staff,
  backendRootDirectory,
  runSeed,
  safeRemoveDirectory,
} from "./seed-utils.js";

const SAMPLE_IDEA_PREFIX = "[Seed Sample]";
const SAMPLE_NOTIFICATION_PREFIX = "[Seed Sample]";
const uploadsIdeasDirectory = path.join(backendRootDirectory, "uploads", "ideas");

const sampleIdeaSeeds = [
  {
    key: "idea-1",
    title: `${SAMPLE_IDEA_PREFIX} Smart Timetable Conflict Detector`,
    description:
      "Detect teaching, room, and lecturer conflicts before timetable publication.",
    authorEmail: "staff.it@uni.edu",
    categoryName: "Digital Services",
    academicYearName: "AY 2025-2026",
    isAnonymous: false,
    createdAt: "2026-04-05T08:30:00.000Z",
  },
  {
    key: "idea-2",
    title: `${SAMPLE_IDEA_PREFIX} AI Writing Feedback Sandbox`,
    description:
      "Provide safe, formative writing feedback before final assignment submission.",
    authorEmail: "staff.it@uni.edu",
    categoryName: "Teaching Quality",
    academicYearName: "AY 2025-2026",
    isAnonymous: true,
    createdAt: "2026-04-04T03:15:00.000Z",
  },
  {
    key: "idea-3",
    title: `${SAMPLE_IDEA_PREFIX} Startup Studio for Final-Year Projects`,
    description:
      "Connect final-year project teams with mentors, demo day, and prototype grants.",
    authorEmail: "qa.coordinator.it@uni.edu",
    categoryName: "Student Experience",
    academicYearName: "AY 2025-2026",
    isAnonymous: false,
    createdAt: "2026-04-03T10:00:00.000Z",
  },
  {
    key: "idea-4",
    title: `${SAMPLE_IDEA_PREFIX} Green Office Challenge`,
    description:
      "Monthly leaderboard for energy and paper savings by department.",
    authorEmail: "qa.manager@uni.edu",
    categoryName: "Operations & Facilities",
    academicYearName: "AY 2025-2026",
    isAnonymous: false,
    createdAt: "2026-03-25T11:30:00.000Z",
  },
  {
    key: "idea-5",
    title: `${SAMPLE_IDEA_PREFIX} Archive Curriculum Sprint`,
    description:
      "Cross-department workshops to remove overlapping modules and modernize outcomes.",
    authorEmail: "qa.manager@uni.edu",
    categoryName: "Teaching Quality",
    academicYearName: "AY 2024-2025",
    isAnonymous: false,
    createdAt: "2025-04-10T09:00:00.000Z",
  },
];

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getRelativeStoragePath(ideaId, fileName) {
  return path.posix.join("uploads", "ideas", String(ideaId), String(fileName));
}

async function writeAttachmentFile(ideaId, fileName, content) {
  const ideaDirectory = path.join(uploadsIdeasDirectory, String(ideaId));
  await fs.mkdir(ideaDirectory, { recursive: true });
  const filePath = path.join(ideaDirectory, fileName);
  await fs.writeFile(filePath, content, "utf8");
  const stats = await fs.stat(filePath);
  return {
    storagePath: getRelativeStoragePath(ideaId, fileName),
    sizeBytes: stats.size,
  };
}

async function clearPreviousSampleData() {
  const ideaPrefixRegex = new RegExp(`^${escapeRegExp(SAMPLE_IDEA_PREFIX)}`);
  const notificationPrefixRegex = new RegExp(escapeRegExp(SAMPLE_NOTIFICATION_PREFIX));

  const previousIdeas = await Idea.find({ title: { $regex: ideaPrefixRegex } }).select("_id");
  const previousIdeaIds = previousIdeas.map((idea) => idea._id);

  if (previousIdeaIds.length > 0) {
    const previousComments = await Comment.find({
      ideaId: { $in: previousIdeaIds },
    }).select("_id");
    const previousCommentIds = previousComments.map((comment) => comment._id);

    await Report.deleteMany({
      $or: [
        { ideaId: { $in: previousIdeaIds } },
        { commentId: { $in: previousCommentIds } },
        { targetType: "IDEA", targetId: { $in: previousIdeaIds } },
        { targetType: "COMMENT", targetId: { $in: previousCommentIds } },
      ],
    });

    await Promise.all([
      Comment.deleteMany({ ideaId: { $in: previousIdeaIds } }),
      IdeaVote.deleteMany({ ideaId: { $in: previousIdeaIds } }),
      IdeaView.deleteMany({ ideaId: { $in: previousIdeaIds } }),
      IdeaAttachment.deleteMany({ ideaId: { $in: previousIdeaIds } }),
      Idea.deleteMany({ _id: { $in: previousIdeaIds } }),
    ]);

    await Promise.all(
      previousIdeaIds.map((ideaId) =>
        safeRemoveDirectory(path.join("uploads", "ideas", String(ideaId)))
      )
    );
  }

  await Notification.deleteMany({
    $or: [
      { title: { $regex: notificationPrefixRegex } },
      { message: { $regex: notificationPrefixRegex } },
    ],
  });
}

async function createIdeas({ staffByEmail, categoryByName, academicYearByName }) {
  const ideasByKey = new Map();

  for (const ideaSeed of sampleIdeaSeeds) {
    const author = staffByEmail.get(ideaSeed.authorEmail);
    const category = categoryByName.get(ideaSeed.categoryName);
    const academicYear = academicYearByName.get(ideaSeed.academicYearName);

    if (!author) {
      throw new Error(`Missing author for sample idea: ${ideaSeed.authorEmail}`);
    }
    if (!category) {
      throw new Error(`Missing category for sample idea: ${ideaSeed.categoryName}`);
    }
    if (!academicYear) {
      throw new Error(
        `Missing academic year for sample idea: ${ideaSeed.academicYearName}`
      );
    }

    const createdAt = new Date(ideaSeed.createdAt);
    const idea = await Idea.create({
      title: ideaSeed.title,
      description: ideaSeed.description,
      categoryId: category._id,
      authorId: author._id,
      departmentId: author.departmentId ?? null,
      academicYearId: academicYear._id,
      isAnonymous: Boolean(ideaSeed.isAnonymous),
      attachmentCount: 0,
      viewCount: 0,
      uniqueViewCount: 0,
      createdAt,
      updatedAt: createdAt,
    });

    ideasByKey.set(ideaSeed.key, idea);
  }

  return ideasByKey;
}

async function createAttachments({ ideasByKey, staffByEmail }) {
  const uploader = staffByEmail.get("staff.it@uni.edu");
  if (!uploader) {
    throw new Error("Missing uploader account: staff.it@uni.edu");
  }

  const attachmentPlan = [
    {
      ideaKey: "idea-1",
      files: [
        {
          fileName: "conflict-cases.md",
          mimeType: "text/markdown",
          content:
            "# Conflict cases\n- Lecturer overlap\n- Room overlap\n- Practical lab overlap\n",
        },
      ],
    },
    {
      ideaKey: "idea-3",
      files: [
        {
          fileName: "mentor-pipeline.json",
          mimeType: "application/json",
          content: JSON.stringify({ mentors: 12, startups: 7 }, null, 2),
        },
      ],
    },
  ];

  for (const plan of attachmentPlan) {
    const idea = ideasByKey.get(plan.ideaKey);
    if (!idea) continue;

    const attachmentRecords = [];
    for (const file of plan.files) {
      const savedFile = await writeAttachmentFile(idea._id, file.fileName, file.content);
      attachmentRecords.push({
        ideaId: idea._id,
        uploaderId: uploader._id,
        originalName: file.fileName,
        storedName: file.fileName,
        storagePath: savedFile.storagePath,
        mimeType: file.mimeType,
        sizeBytes: savedFile.sizeBytes,
        createdAt: new Date(idea.createdAt),
      });
    }

    if (attachmentRecords.length > 0) {
      await IdeaAttachment.insertMany(attachmentRecords);
      await Idea.updateOne(
        { _id: idea._id },
        { $set: { attachmentCount: attachmentRecords.length } }
      );
    }
  }
}

async function createComments({ ideasByKey, staffByEmail }) {
  const commentsByKey = new Map();
  const commentSeeds = [
    {
      key: "comment-1",
      ideaKey: "idea-1",
      authorEmail: "qa.coordinator.it@uni.edu",
      content: "This directly addresses a current pain point.",
      isAnonymous: false,
      createdAt: "2026-04-05T10:00:00.000Z",
    },
    {
      key: "comment-2",
      ideaKey: "idea-1",
      authorEmail: "qa.manager@uni.edu",
      parentKey: "comment-1",
      content: "Please add a rollout plan and KPI targets.",
      isAnonymous: false,
      createdAt: "2026-04-05T10:45:00.000Z",
    },
    {
      key: "comment-3",
      ideaKey: "idea-2",
      authorEmail: "staff.it@uni.edu",
      content: "Need guardrails for content generation vs. feedback.",
      isAnonymous: true,
      createdAt: "2026-04-04T07:00:00.000Z",
    },
  ];

  for (const seed of commentSeeds) {
    const idea = ideasByKey.get(seed.ideaKey);
    const author = staffByEmail.get(seed.authorEmail);
    const parent = seed.parentKey ? commentsByKey.get(seed.parentKey) : null;
    if (!idea || !author) continue;

    const createdAt = new Date(seed.createdAt);
    const comment = await Comment.create({
      ideaId: idea._id,
      parentCommentId: parent?._id ?? null,
      authorId: author._id,
      content: seed.content,
      isAnonymous: Boolean(seed.isAnonymous),
      createdAt,
      updatedAt: createdAt,
    });
    commentsByKey.set(seed.key, comment);
  }

  return commentsByKey;
}

async function createVotes({ ideasByKey, staffByEmail }) {
  const votePlan = [
    {
      ideaKey: "idea-1",
      up: ["qa.manager@uni.edu", "qa.coordinator.it@uni.edu", "staff.it@uni.edu"],
      down: [],
    },
    {
      ideaKey: "idea-2",
      up: ["qa.coordinator.it@uni.edu"],
      down: ["qa.manager@uni.edu"],
    },
  ];

  for (const plan of votePlan) {
    const idea = ideasByKey.get(plan.ideaKey);
    if (!idea) continue;

    const records = [];
    for (const email of plan.up) {
      const voter = staffByEmail.get(email);
      if (!voter) continue;
      records.push({ ideaId: idea._id, voterId: voter._id, type: "UP" });
    }
    for (const email of plan.down) {
      const voter = staffByEmail.get(email);
      if (!voter) continue;
      records.push({ ideaId: idea._id, voterId: voter._id, type: "DOWN" });
    }

    if (records.length > 0) {
      await IdeaVote.insertMany(records);
    }
  }
}

async function createViews({ ideasByKey, staffByEmail }) {
  const idea = ideasByKey.get("idea-1");
  if (!idea) {
    return;
  }

  const viewerEmails = ["qa.manager@uni.edu", "qa.coordinator.it@uni.edu", "staff.it@uni.edu"];
  const records = viewerEmails
    .map((email) => {
      const viewer = staffByEmail.get(email);
      if (!viewer) return null;
      return { ideaId: idea._id, viewerId: viewer._id, lastViewedAt: new Date() };
    })
    .filter(Boolean);

  if (records.length > 0) {
    await IdeaView.insertMany(records);
    await Idea.updateOne(
      { _id: idea._id },
      { $set: { uniqueViewCount: records.length, viewCount: records.length + 5 } }
    );
  }
}

async function createReports({ ideasByKey, commentsByKey, staffByEmail }) {
  const idea = ideasByKey.get("idea-2");
  const comment = commentsByKey.get("comment-3");
  const reporter = staffByEmail.get("qa.coordinator.it@uni.edu");
  if (!reporter || !idea) {
    return;
  }

  const records = [
    {
      targetType: "IDEA",
      targetId: idea._id,
      ideaId: idea._id,
      commentId: null,
      reportedBy: reporter._id,
      reason: `${SAMPLE_IDEA_PREFIX} moderation-review`,
      details: "Sample report for moderation queue testing.",
      status: "OPEN",
    },
  ];

  if (comment) {
    records.push({
      targetType: "COMMENT",
      targetId: comment._id,
      ideaId: comment.ideaId ?? null,
      commentId: comment._id,
      reportedBy: reporter._id,
      reason: `${SAMPLE_IDEA_PREFIX} comment-review`,
      details: "Sample comment report for moderation queue testing.",
      status: "OPEN",
    });
  }

  await Report.insertMany(records);
}

async function createNotifications({ ideasByKey, staffByEmail }) {
  const recipient = staffByEmail.get("staff.it@uni.edu");
  const linkedIdea = ideasByKey.get("idea-1");
  if (!recipient || !linkedIdea) {
    return;
  }

  await Notification.insertMany([
    {
      recipientId: recipient._id,
      type: "IDEA_COMMENTED",
      title: `${SAMPLE_NOTIFICATION_PREFIX} New comment`,
      message: `${SAMPLE_NOTIFICATION_PREFIX} Someone commented on your idea.`,
      link: `/ideas/${linkedIdea._id}`,
      isRead: false,
    },
  ]);
}

async function seedSampleData() {
  await seedFoundation();
  await clearPreviousSampleData();

  const [staffs, categories, academicYears] = await Promise.all([
    Staff.find({}),
    Category.find({}),
    AcademicYear.find({}),
  ]);

  const staffByEmail = new Map(staffs.map((staff) => [staff.email, staff]));
  const categoryByName = new Map(categories.map((category) => [category.name, category]));
  const academicYearByName = new Map(
    academicYears.map((academicYear) => [academicYear.name, academicYear])
  );

  const ideasByKey = await createIdeas({
    staffByEmail,
    categoryByName,
    academicYearByName,
  });
  await createAttachments({ ideasByKey, staffByEmail });
  const commentsByKey = await createComments({ ideasByKey, staffByEmail });
  await createVotes({ ideasByKey, staffByEmail });
  await createViews({ ideasByKey, staffByEmail });
  await createReports({ ideasByKey, commentsByKey, staffByEmail });
  await createNotifications({ ideasByKey, staffByEmail });

  console.log(`Sample seed completed. Ideas created: ${ideasByKey.size}`);
}

export { seedSampleData };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await runSeed(seedSampleData, { label: "Sample seed" });
}
