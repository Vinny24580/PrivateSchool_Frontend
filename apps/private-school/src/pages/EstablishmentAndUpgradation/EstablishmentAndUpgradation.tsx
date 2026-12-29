import { useEffect, useMemo, useRef } from 'react';
import ApplicationFormLayout from '../../common/components/ApplicationFormLayout/ApplicationFormLayout';
import StepPlaceholder from '../../common/components/StepPlaceholder/StepPlaceholder';
import { useFormSteps } from '../../common/hooks/useFormSteps';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1Master,
  fetchForm1SectionDetails,
} from '../../redux/form1/form1Slice';
import { Form1SideBarHead } from '../../redux/form1/form1Types';
import BuildingDetails from './components/BuildingDetails/BuildingDetails';
import ClassRoomDetails from './components/ClassRoomDetails/ClassRoomDetails';
import CommitteeMembers, {
  CommitteeMembersRef,
} from './components/CommitteeMembers/CommitteeMembers';
import Enclosures from './components/Enclosures/Enclosures';
import FeeDetails from './components/FeeDetails/FeeDetails';
import FeeStructure from './components/FeeStructure/FeeStructure';
import GeneralInformation, {
  GeneralInformationRef,
} from './components/GeneralInformation/GeneralInformation';
import LandDetails from './components/LandDetails/LandDetails';
import ManagingCommittee, {
  ManagingCommitteeRef,
} from './components/ManagingCommittee/ManagingCommittee';
import StaffDetails from './components/StaffDetails/StaffDetails';
import StaffStatement from './components/StaffStatement/StaffStatement';
import { steps } from './data/steps';

// Match sidebar step key with form1Heads.sideBarHeads item to extract exact headCode
const STEP_HEAD_KEYWORDS: Record<string, string[]> = {
  general: ['general', 'gen'],
  'managing-committee': ['managing committee', 'managing', 'manag', 'mc'],
  'committee-members': ['committee member', 'member'],
  'land-details': ['land'],
  'building-details': ['building'],
  'class-rooms': ['class room', 'classroom'],
  'staff-statement': ['staff statement', 'statement'],
  'staff-details': ['staff detail', 'staff'],
  'fee-structure': ['fee structure'],
  'fee-details': ['fee detail', 'fee'],
  enclosures: ['enclosure', 'document'],
};

const findHeadForStep = (
  sideBarHeads: Form1SideBarHead[],
  stepKey: string,
  stepIndex: number
): Form1SideBarHead | null => {
  if (!sideBarHeads.length) return null;

  const keywords = STEP_HEAD_KEYWORDS[stepKey] ?? [stepKey.replace('-', ' ')];

  const matched = sideBarHeads.find((head) => {
    const title = (head.headTitle || '').toLowerCase();
    const code = (head.headCode || '').toLowerCase();
    return keywords.some(
      (kw) =>
        title.includes(kw.toLowerCase()) || code.includes(kw.toLowerCase())
    );
  });

  return matched ?? sideBarHeads[stepIndex] ?? null;
};

/* ---------- Page ---------- */

export function EstablishmentAndUpgradation() {
  const dispatch = useAppDispatch();
  const { activeIndex, goTo, next, progress } = useFormSteps(steps.length);
  const activeStep = steps[activeIndex];

  const generalInfoRef = useRef<GeneralInformationRef>(null);
  const managingCommitteeRef = useRef<ManagingCommitteeRef>(null);
  const committeeMembersRef = useRef<CommitteeMembersRef>(null);

  const {
    savingGeneralDetails,
    savingManagingCommittee,
    savingCommitteeMember,
    savedAppId,
    form1Heads,
  } = useAppSelector((state) => state.form1);

  // Load form1Heads on mount if not already loaded
  useEffect(() => {
    if (!form1Heads) {
      dispatch(fetchForm1Master('form1Heads'));
    }
  }, [dispatch, form1Heads]);

  // Active tab ka head object form1Heads.sideBarHeads se dynamically match karein
  const activeHeadItem = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return findHeadForStep(sideBarHeads, activeStep.key, activeIndex);
  }, [form1Heads, activeStep.key, activeIndex]);

  // Managing Committee tab ka specific head object (headCode pass karne ke liye)
  const managingCommitteeHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return findHeadForStep(sideBarHeads, 'managing-committee', 1);
  }, [form1Heads]);

  // AppId pehle activeHeadItem.appId (GetForm1Heads response) se lein,
  // agar wahan na mile to savedAppId, aur agar wo bhi na mile to fallback 26464
  const resolvedAppId = useMemo(() => {
    const headAppId = Number(activeHeadItem?.appId ?? 0);
    if (headAppId > 0) return headAppId;
    const anyHeadWithId = form1Heads?.sideBarHeads?.find(
      (h) => h.appId !== null && Number(h.appId) > 0
    );
    if (anyHeadWithId) return Number(anyHeadWithId.appId);
    if (savedAppId && savedAppId > 0) return savedAppId;
    return DEFAULT_FALLBACK_APP_ID;
  }, [activeHeadItem, form1Heads, savedAppId]);

  // Check karein ki valid appId mil chuka hai ya nahi
  const hasAppId = resolvedAppId > 0;

  // Active tab ka headCode
  const currentHeadCode = activeHeadItem?.headCode ?? '';

  // Jab bhi active tab change ho, form1Heads ke appId aur active headCode se section details fetch karein
  useEffect(() => {
    if (resolvedAppId > 0 && currentHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: currentHeadCode,
        })
      );
    }
  }, [dispatch, resolvedAppId, currentHeadCode]);

  const handleStepChange = (index: number) => {
    if (index > 0 && !hasAppId) {
      return;
    }

    const targetStep = steps[index];
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const targetHead = findHeadForStep(sideBarHeads, targetStep.key, index);
    const targetAppId =
      Number(targetHead?.appId ?? 0) ||
      resolvedAppId ||
      DEFAULT_FALLBACK_APP_ID;

    if (targetAppId > 0 && targetHead?.headCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: targetAppId,
          headCode: targetHead.headCode,
        })
      );
    }

    goTo(index);
  };

  const handleSaveAndNext = async () => {
    if (activeStep.key === 'general' && generalInfoRef.current) {
      const isSaved = await generalInfoRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (
      activeStep.key === 'managing-committee' &&
      managingCommitteeRef.current
    ) {
      const isSaved = await managingCommitteeRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'committee-members' && committeeMembersRef.current) {
      const isValid = await committeeMembersRef.current.submitForm();
      if (isValid) {
        next(); // Moves to Land Details step
      }
      return;
    }

    if (!hasAppId) {
      return;
    }

    next();
  };

  const handleReset = () => {
    if (activeStep.key === 'general' && generalInfoRef.current) {
      generalInfoRef.current.resetForm();
      return;
    }
    if (
      activeStep.key === 'managing-committee' &&
      managingCommitteeRef.current
    ) {
      managingCommitteeRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'committee-members' && committeeMembersRef.current) {
      committeeMembersRef.current.resetForm();
      return;
    }
    goTo(0);
  };

  const isAnyStepSaving =
    savingGeneralDetails || savingManagingCommittee || savingCommitteeMember;

  const stepViews: Record<string, React.ReactNode> = {
    general: <GeneralInformation ref={generalInfoRef} />,
    'managing-committee': (
      <ManagingCommittee
        ref={managingCommitteeRef}
        appId={resolvedAppId}
        headCode={managingCommitteeHead?.headCode}
      />
    ),
    'committee-members': (
      <CommitteeMembers ref={committeeMembersRef} appId={resolvedAppId} />
    ),
    'land-details': <LandDetails />,
    'building-details': <BuildingDetails />,
    'class-rooms': <ClassRoomDetails />,
    'staff-statement': <StaffStatement />,
    'staff-details': <StaffDetails />,
    'fee-structure': <FeeStructure />,
    'fee-details': <FeeDetails />,
    enclosures: <Enclosures />,
  };

  return (
    <ApplicationFormLayout
      breadcrumbs={['Dashboard', 'Apply New Application', 'Form I']}
      title="Application for Establishment of new school (Form-I)"
      note="[See Rule 29(1)] · * Mandatory fields"
      steps={steps}
      activeIndex={activeIndex}
      progress={progress}
      isSaving={isAnyStepSaving}
      hasAppId={hasAppId}
      onStepChange={handleStepChange}
      onReset={handleReset}
      onNext={handleSaveAndNext}
    >
      {stepViews[activeStep.key] ?? (
        <StepPlaceholder title={activeStep.label} />
      )}
    </ApplicationFormLayout>
  );
}

export default EstablishmentAndUpgradation;
