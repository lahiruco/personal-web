import { LessonPage, lessonMetadata } from '@/torquelab/components/learning/LessonPage';
import { LESSON_IDS } from '@/torquelab/data/learning/lessons';

type Params = Promise<{ lessonId: string }>;

export const generateStaticParams = () => LESSON_IDS.map((lessonId) => ({ lessonId }));

export const dynamicParams = false;

export const generateMetadata = async ({ params }: { params: Params }) => lessonMetadata((await params).lessonId, 'en');

export default async function Page({ params }: { params: Params }) {
  return <LessonPage lessonId={(await params).lessonId} lang="en" />;
}
