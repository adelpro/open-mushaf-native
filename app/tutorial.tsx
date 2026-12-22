import { Seo, TutorialGuide } from '@/components';

export default function TutorialScreen() {
  return (
    <>
      <Seo
        title="تعليمي - المصحف المفتوح"
        description="جولة تعريفية بتطبيق المصحف المفتوح: القراءة، التخصيص، والعمل دون اتصال"
      />
      <TutorialGuide />
    </>
  );
}
