import {
  getPassItOnItemLabel,
  isFilePassItem,
} from "./PassItOn.js";

const STORAGE_KEY = "courseshelf-posts";

export function getPosts() {
  try {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    let changed = false;
    const fixed = posts.map((post) => {
      if (post.seller === "Hiram Chen '27") {
        changed = true;
        return { ...post, seller: "Emily Chen '27" };
      }
      return post;
    });
    if (changed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fixed));
    }
    return fixed;
  } catch (error) {
    return [];
  }
}

export function savePost(post) {
  const posts = getPosts();
  posts.unshift(post);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

export function deletePost(postId) {
  const posts = getPosts().filter((post) => post.id !== postId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

export function applyPosts(data) {
  const posts = getPosts();

  data.courses = data.courses.map((course) => {
    const coursePosts = posts.filter((post) => post.courseId === course.id);
    const textbookPosts = coursePosts.filter(
      (post) => !isFilePassItem(post.itemId)
    );
    const filePosts = coursePosts.filter((post) => isFilePassItem(post.itemId));

    const materials = (course.materials || []).map((material) => {
      const extra = textbookPosts
        .filter((post) => post.itemId === material.id)
        .map((post) => ({
          seller: post.seller,
          price: post.price,
          detail: post.detail,
          primary: true,
          posted: true,
        }));

      const listings = [...extra, ...(material.listings || [])];
      const from =
        listings.find((item) => String(item.price).toLowerCase() === "free")
          ?.price ||
        listings[0]?.price ||
        material.used?.from ||
        "—";

      return {
        ...material,
        listings,
        used: {
          listings: listings.length,
          from,
        },
      };
    });

    const uploadedNotes = filePosts.map((post) => ({
      id: post.id,
      type: post.itemId,
      title: getPassItOnItemLabel(post.itemId, course),
      author: post.seller,
      section: course.professor,
      term: data.passItOn?.previousTerm || data.term,
      tags: ["Student-shared"],
      viewerNotes: post.viewerNotes || "",
      preview: post.viewerNotes || post.detail || "",
      fileName: post.fileName || "notes.pdf",
      fileDataUrl: post.fileDataUrl || "",
      posted: true,
    }));

    const noteItems = [...uploadedNotes, ...(course.noteItems || [])];

    return {
      ...course,
      materials,
      books: materials.length,
      // Same rows the Pass It On tab lists: used copies (posted ones are
      // already in material.listings) plus shared files.
      passItOn:
        materials.reduce((total, material) => total + material.listings.length, 0) +
        filePosts.length,
      filePosts,
      noteItems,
      notes: noteItems.length,
    };
  });

  return data;
}

export function getMyPosts(data) {
  return getPosts().map((post) => {
    const course = data.courses.find((item) => item.id === post.courseId);
    return {
      ...post,
      courseCode: course?.code || post.courseId,
      courseTitle: course?.title || "",
      bookTitle: getPassItOnItemLabel(post.itemId, course),
      isFile: isFilePassItem(post.itemId),
    };
  });
}

export function findNote(course, noteId) {
  return (course.noteItems || []).find((note) => note.id === noteId);
}
