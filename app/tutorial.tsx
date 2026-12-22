import { Seo, TutorialGuide } from '@/components';

export default function TutorialScreen() {
  return (
    <>
      <Seo
        title="جولة تعريفية - المصحف المفتوح"
        description="جولة تعريفية بأهم مزايا المصحف المفتوح: تعدد الروايات، والتخصيص، والقراءة دون اتصال"
      />
      <TutorialGuide />
    </>
  );
}
