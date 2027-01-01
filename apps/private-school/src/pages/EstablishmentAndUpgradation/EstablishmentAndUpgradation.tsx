import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import BuildingDetails, {
  BuildingDetailsRef,
} from './components/BuildingDetails/BuildingDetails';
import ClassRoomDetails, {
  ClassRoomDetailsRef,
} from './components/ClassRoomDetails/ClassRoomDetails';
import CommitteeMembers, {
  CommitteeMembersRef,
} from './components/CommitteeMembers/CommitteeMembers';
import Enclosures from './components/Enclosures/Enclosures';
import FeeDetails, { FeeDetailsRef } from './components/FeeDetails/FeeDetails';
import FeeStructure, {
  FeeStructureRef,
} from './components/FeeStructure/FeeStructure';
import GeneralInformation, {
  GeneralInformationRef,
} from './components/GeneralInformation/GeneralInformation';
import LandDetails, {
  LandDetailsRef,
} from './components/LandDetails/LandDetails';
import ManagingCommittee, {
  ManagingCommitteeRef,
} from './components/ManagingCommittee/ManagingCommittee';
import StaffDetails, {
  StaffDetailsRef,
} from './components/StaffDetails/StaffDetails';
import StaffStatement, {
  StaffStatementRef,
} from './components/StaffStatement/StaffStatement';
import { steps } from './data/steps';

// Exact headCode mapping from GetForm1Heads -> sideBarHeads
const STEP_EXACT_HEAD_CODES: Record<string, string> = {
  general: 'GenInfo',
  'managing-committee': 'MgmCom',
  'committee-members': 'MgmComList',
  'land-details': 'Land',
  'building-details': 'Build',
  'class-rooms': 'ClassRoom',
  'staff-statement': 'Staff',
  'staff-details': 'StaffDetail',
  'fee-structure': 'Fee',
  'fee-details': 'FeeDetail',
  enclosures: 'Encl',
};

const STEP_HEAD_KEYWORDS: Record<string, string[]> = {
  general: ['general information', 'geninfo'],
  'managing-committee': ['managing committee', 'mgmcom'],
  'committee-members': ['committee members', 'mgmcomlist'],
  'land-details': ['land details', 'land'],
  'building-details': ['building details', 'build'],
  'class-rooms': ['class rooms detail', 'classroom'],
  'staff-statement': ['staff statement', 'staff'],
  'staff-details': ['staff details', 'staffdetail'],
  'fee-structure': ['fee structure', 'fee'],
  'fee-details': ['fee details', 'feedetail'],
  enclosures: ['enclosures', 'encl'],
};

const findHeadForStep = (
  sideBarHeads: Form1SideBarHead[],
  stepKey: string,
  stepIndex: number
): Form1SideBarHead | null => {
  if (!sideBarHeads.length) return null;

  // 1. First try exact headCode match (case-insensitive)
  const expectedCode = STEP_EXACT_HEAD_CODES[stepKey];
  if (expectedCode) {
    const exactMatch = sideBarHeads.find(
      (head) =>
        (head.headCode || '').trim().toLowerCase() ===
        expectedCode.toLowerCase()
    );
    if (exactMatch) return exactMatch;
  }

  // 2. Fallback to exact headTitle / keyword match
  const keywords = STEP_HEAD_KEYWORDS[stepKey] ?? [stepKey.replace('-', ' ')];
  const matched = sideBarHeads.find((head) => {
    const title = (head.headTitle || '').trim().toLowerCase();
    const code = (head.headCode || '').trim().toLowerCase();
    return keywords.some(
      (kw) => title === kw.toLowerCase() || code === kw.toLowerCase()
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
  const landDetailsRef = useRef<LandDetailsRef>(null);
  const buildingDetailsRef = useRef<BuildingDetailsRef>(null);
  const classRoomDetailsRef = useRef<ClassRoomDetailsRef>(null);
  const staffStatementRef = useRef<StaffStatementRef>(null);
  const staffDetailsRef = useRef<StaffDetailsRef>(null);
  const feeStructureRef = useRef<FeeStructureRef>(null);
  const feeDetailsRef = useRef<FeeDetailsRef>(null);
  const [canAccessCommitteeMembers, setCanAccessCommitteeMembers] =
    useState<boolean>(false);

  const {
    savingGeneralDetails,
    savingManagingCommittee,
    savingCommitteeMember,
    savingLandDetails,
    savingBuildingDetails,
    savingClassRoom,
    savingStaffStatement,
    savingStaffDetail,
    savingFeeStructure,
    savingFeeDetail,
    savedAppId,
    form1Heads,
    activeSectionHeadCode,
    activeSectionDetails,
  } = useAppSelector((state) => state.form1);

  useEffect(() => {
    if (!form1Heads) {
      dispatch(fetchForm1Master('form1Heads'));
    }
  }, [dispatch, form1Heads]);

  const activeHeadItem = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return findHeadForStep(sideBarHeads, activeStep.key, activeIndex);
  }, [form1Heads, activeStep.key, activeIndex]);

  const managingCommitteeHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return findHeadForStep(sideBarHeads, 'managing-committee', 1);
  }, [form1Heads]);

  const CommitteeMembersHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return findHeadForStep(sideBarHeads, 'committee-members', 2);
  }, [form1Heads]);

  const landDetailsHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const landIdx = steps.findIndex((s) => s.key === 'land-details');
    return findHeadForStep(
      sideBarHeads,
      'land-details',
      landIdx !== -1 ? landIdx : 3
    );
  }, [form1Heads]);

  const buildingDetailsHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const buildingIdx = steps.findIndex((s) => s.key === 'building-details');
    return findHeadForStep(
      sideBarHeads,
      'building-details',
      buildingIdx !== -1 ? buildingIdx : 4
    );
  }, [form1Heads]);

  const classRoomsHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const idx = steps.findIndex((s) => s.key === 'class-rooms');
    return findHeadForStep(sideBarHeads, 'class-rooms', idx !== -1 ? idx : 5);
  }, [form1Heads]);

  const staffStatementHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const idx = steps.findIndex((s) => s.key === 'staff-statement');
    return findHeadForStep(
      sideBarHeads,
      'staff-statement',
      idx !== -1 ? idx : 6
    );
  }, [form1Heads]);

  const staffDetailsHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const idx = steps.findIndex((s) => s.key === 'staff-details');
    return findHeadForStep(sideBarHeads, 'staff-details', idx !== -1 ? idx : 7);
  }, [form1Heads]);

  const feeStructureHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const idx = steps.findIndex((s) => s.key === 'fee-structure');
    return findHeadForStep(sideBarHeads, 'fee-structure', idx !== -1 ? idx : 8);
  }, [form1Heads]);

  const feeDetailsHead = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    const idx = steps.findIndex((s) => s.key === 'fee-details');
    return findHeadForStep(sideBarHeads, 'fee-details', idx !== -1 ? idx : 9);
  }, [form1Heads]);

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

  const hasAppId = resolvedAppId > 0;
  const currentHeadCode = activeHeadItem?.headCode ?? '';
  const mcHeadCode = managingCommitteeHead?.headCode || 'MgmCom';

  useEffect(() => {
    if (resolvedAppId > 0 && mcHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: mcHeadCode,
        })
      );
    }
  }, [dispatch, resolvedAppId, mcHeadCode]);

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

  useEffect(() => {
    if (activeSectionHeadCode !== mcHeadCode || !activeSectionDetails) return;

    const unwrapped = Array.isArray(activeSectionDetails)
      ? activeSectionDetails[0]
      : (activeSectionDetails as Record<string, unknown>)?.response ??
        (activeSectionDetails as Record<string, unknown>)?.data ??
        activeSectionDetails;

    if (!unwrapped || typeof unwrapped !== 'object') return;

    const dataObj = unwrapped as Record<string, unknown>;
    const rawIsCompo =
      dataObj.isCompoMgmtComm ?? dataObj.IsCompoMgmtComm ?? false;
    const rawMemberCount = Number(
      dataObj.noOfMember ?? dataObj.NoOfMember ?? 0
    );

    const isCompoTrue =
      rawIsCompo === true ||
      rawIsCompo === 1 ||
      String(rawIsCompo).trim().toLowerCase() === 'true' ||
      String(rawIsCompo).trim().toLowerCase() === 'yes';

    const isAllowed = isCompoTrue && rawMemberCount > 0;
    setCanAccessCommitteeMembers(isAllowed);
  }, [activeSectionDetails, activeSectionHeadCode, mcHeadCode]);

  useEffect(() => {
    if (activeStep.key === 'committee-members' && !canAccessCommitteeMembers) {
      const mcIndex = steps.findIndex((s) => s.key === 'managing-committee');
      goTo(mcIndex !== -1 ? mcIndex : 0);
    }
  }, [activeStep.key, canAccessCommitteeMembers, goTo]);

  const handleEligibilityChange = useCallback(
    (isAllowed: boolean, _memberCount: number) => {
      setCanAccessCommitteeMembers(isAllowed);
    },
    []
  );

  const disabledStepKeys = useMemo(() => {
    return canAccessCommitteeMembers ? [] : ['committee-members'];
  }, [canAccessCommitteeMembers]);

  const handleStepChange = (index: number) => {
    if (index > 0 && !hasAppId) {
      return;
    }

    const targetStep = steps[index];
    if (disabledStepKeys.includes(targetStep.key)) {
      return;
    }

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
        const committeeIndex = steps.findIndex(
          (s) => s.key === 'committee-members'
        );
        const landIndex = steps.findIndex((s) => s.key === 'land-details');

        if (committeeIndex !== -1 && landIndex !== -1) {
          if (!canAccessCommitteeMembers) {
            goTo(landIndex);
          } else {
            goTo(committeeIndex);
          }
        } else {
          next();
        }
      }
      return;
    }

    if (activeStep.key === 'committee-members' && committeeMembersRef.current) {
      const isValid = await committeeMembersRef.current.submitForm();
      if (isValid) {
        next();
      }
      return;
    }

    if (activeStep.key === 'land-details' && landDetailsRef.current) {
      const isSaved = await landDetailsRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'building-details' && buildingDetailsRef.current) {
      const isSaved = await buildingDetailsRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'class-rooms' && classRoomDetailsRef.current) {
      const isSaved = await classRoomDetailsRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'staff-statement' && staffStatementRef.current) {
      const isSaved = await staffStatementRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'staff-details' && staffDetailsRef.current) {
      const isValid = await staffDetailsRef.current.submitForm();
      if (isValid) {
        next();
      }
      return;
    }

    if (activeStep.key === 'fee-structure' && feeStructureRef.current) {
      const isSaved = await feeStructureRef.current.submitForm();
      if (isSaved) {
        next();
      }
      return;
    }

    if (activeStep.key === 'fee-details' && feeDetailsRef.current) {
      const isValid = await feeDetailsRef.current.submitForm();
      if (isValid) {
        next();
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
    if (activeStep.key === 'land-details' && landDetailsRef.current) {
      landDetailsRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'building-details' && buildingDetailsRef.current) {
      buildingDetailsRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'class-rooms' && classRoomDetailsRef.current) {
      classRoomDetailsRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'staff-statement' && staffStatementRef.current) {
      staffStatementRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'staff-details' && staffDetailsRef.current) {
      staffDetailsRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'fee-structure' && feeStructureRef.current) {
      feeStructureRef.current.resetForm();
      return;
    }
    if (activeStep.key === 'fee-details' && feeDetailsRef.current) {
      feeDetailsRef.current.resetForm();
      return;
    }
    goTo(0);
  };

  const isAnyStepSaving =
    savingGeneralDetails ||
    savingManagingCommittee ||
    savingCommitteeMember ||
    savingLandDetails ||
    savingBuildingDetails ||
    savingClassRoom ||
    savingStaffStatement ||
    savingStaffDetail ||
    savingFeeStructure ||
    savingFeeDetail;

  const stepViews: Record<string, React.ReactNode> = {
    general: <GeneralInformation ref={generalInfoRef} />,
    'managing-committee': (
      <ManagingCommittee
        ref={managingCommitteeRef}
        appId={resolvedAppId}
        headCode={managingCommitteeHead?.headCode}
        onEligibilityChange={handleEligibilityChange}
      />
    ),
    'committee-members': (
      <CommitteeMembers ref={committeeMembersRef} appId={resolvedAppId} />
    ),
    'land-details': (
      <LandDetails
        ref={landDetailsRef}
        appId={resolvedAppId}
        headCode={landDetailsHead?.headCode}
      />
    ),
    'building-details': (
      <BuildingDetails
        ref={buildingDetailsRef}
        appId={resolvedAppId}
        headCode={buildingDetailsHead?.headCode}
      />
    ),
    'class-rooms': (
      <ClassRoomDetails
        ref={classRoomDetailsRef}
        appId={resolvedAppId}
        headCode={classRoomsHead?.headCode}
      />
    ),
    'staff-statement': (
      <StaffStatement
        ref={staffStatementRef}
        appId={resolvedAppId}
        headCode={staffStatementHead?.headCode}
      />
    ),
    'staff-details': (
      <StaffDetails
        ref={staffDetailsRef}
        appId={resolvedAppId}
        headCode={staffDetailsHead?.headCode}
      />
    ),
    'fee-structure': (
      <FeeStructure
        ref={feeStructureRef}
        appId={resolvedAppId}
        headCode={feeStructureHead?.headCode}
      />
    ),
    'fee-details': (
      <FeeDetails
        ref={feeDetailsRef}
        appId={resolvedAppId}
        headCode={feeDetailsHead?.headCode || 'FeeDetail'}
      />
    ),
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
      disabledStepKeys={disabledStepKeys}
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
