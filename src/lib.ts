import { getCollection } from 'astro:content';
export const getPosts = async () =>
  (await getCollection('diario', ({ data }) => !data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
