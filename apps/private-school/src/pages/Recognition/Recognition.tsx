import ApplicationFormLayout from '../../common/components/ApplicationFormLayout/ApplicationFormLayout';
import StepPlaceholder from '../../common/components/StepPlaceholder/StepPlaceholder';
import { useFormSteps } from '../../common/hooks/useFormSteps';
import { steps } from './data/steps';

/* ---------- Page ---------- */

export function Recognition() {
  const { activeIndex, goTo, next, progress } = useFormSteps(steps.length);
  const activeStep = steps[activeIndex];

  /* Add each step here as you build it (files go in ./components),
     keyed by the key in data/steps.ts */
  const stepViews: Record<string, React.ReactNode> = {};

  return (
    <ApplicationFormLayout
      breadcrumbs={['Dashboard', 'Apply New Application', 'Form II']}
      title="Application for Recognition of Private School (Form-II)"
      note="* Mandatory fields"
      steps={steps}
      activeIndex={activeIndex}
      progress={progress}
      onStepChange={goTo}
      onReset={() => goTo(0)}
      onNext={next}
    >
      {stepViews[activeStep.key] ?? (
        <StepPlaceholder title={activeStep.label} />
      )}
    </ApplicationFormLayout>
  );
}

export default Recognition;
