import React, { useRef } from 'react';
import { useMutation } from '@apollo/client';
import { defineMessages, useIntl } from 'react-intl';
import LockViewersComponent from './component';
import useCurrentUser from '/imports/ui/core/hooks/useCurrentUser';
import { SET_LOCK_SETTINGS_PROPS, SET_WEBCAM_ONLY_FOR_MODERATOR } from './mutations';
import { SET_POLICY } from '/imports/ui/components/user-list/guest-management/waiting-users/mutations';
import useMeeting from '../../core/hooks/useMeeting';
import { useIsChatEnabled, useIsPrivateChatEnabled, useIsSharedNotesEnabled } from '../../services/features';
import { notify } from '/imports/ui/services/notification';
import {
  ASK_MODERATOR,
  ALWAYS_ACCEPT,
  ALWAYS_DENY,
} from '/imports/ui/components/user-list/guest-management/waiting-users/service';
import isUserListSearchEnabled from '../user-list/user-search/service';

const intlMessages = defineMessages({
  [ASK_MODERATOR()]: {
    id: 'app.guest-policy.button.askModerator',
    description: 'Ask moderator button label',
  },
  [ALWAYS_ACCEPT()]: {
    id: 'app.guest-policy.button.alwaysAccept',
    description: 'Always accept button label',
  },
  [ALWAYS_DENY()]: {
    id: 'app.guest-policy.button.alwaysDeny',
    description: 'Always deny button label',
  },
  feedbackMessage: {
    id: 'app.guest-policy.feedbackMessage',
    description: 'Feedback message for guest policy change',
  },
});

const LockViewersContainer = (props) => {
  const { data: currentUserData } = useCurrentUser((user) => ({
    isModerator: user.isModerator,
  }));
  const amIModerator = currentUserData?.isModerator;
  const intl = useIntl();

  const [setLockSettingsProps] = useMutation(SET_LOCK_SETTINGS_PROPS);
  const [setWebcamOnlyForModerator] = useMutation(SET_WEBCAM_ONLY_FOR_MODERATOR);
  const [setPolicy] = useMutation(SET_POLICY);

  const updateLockSettings = (lockSettings) => {
    setLockSettingsProps({
      variables: {
        disableCam: lockSettings.disableCam,
        disableMic: lockSettings.disableMic,
        disablePrivChat: lockSettings.disablePrivateChat,
        disablePubChat: lockSettings.disablePublicChat,
        disableNotes: lockSettings.disableNotes,
        hideUserList: lockSettings.hideUserList,
        lockOnJoin: lockSettings.lockOnJoin,
        lockOnJoinConfigurable: lockSettings.lockOnJoinConfigurable,
        hideViewersCursor: lockSettings.hideViewersCursor,
        hideViewersAnnotation: lockSettings.hideViewersAnnotation,
      },
    });
  };

  const updateWebcamsOnlyForModerator = (webcamsOnlyForModerator) => {
    setWebcamOnlyForModerator({
      variables: {
        webcamsOnlyForModerator,
      },
    });
  };

  const updateGuestPolicy = (guestPolicy) => {
    setPolicy({
      variables: {
        guestPolicy,
      },
    });
    notify(
      intl.formatMessage(intlMessages.feedbackMessage)
      + intl.formatMessage(intlMessages[guestPolicy]),
      'success',
    );
  };

  const { setIsOpen } = props;
  const closeModal = () => setIsOpen(false);
  const { data: meeting } = useMeeting((m) => ({
    lockSettings: m.lockSettings,
    usersPolicies: m.usersPolicies,
  }));
  const isChatEnabled = useIsChatEnabled();
  const isPrivateChatEnabled = useIsPrivateChatEnabled();
  const isSharedNotesEnabled = useIsSharedNotesEnabled();
  const isUserSearchEnabled = useRef(isUserListSearchEnabled());

  return amIModerator && meeting && (
    <LockViewersComponent
      updateWebcamsOnlyForModerator={updateWebcamsOnlyForModerator}
      updateLockSettings={updateLockSettings}
      updateGuestPolicy={updateGuestPolicy}
      closeModal={closeModal}
      meeting={meeting}
      isChatEnabled={isChatEnabled}
      isPrivateChatEnabled={isPrivateChatEnabled}
      isSharedNotesEnabled={isSharedNotesEnabled}
      isUserSearchEnabled={isUserSearchEnabled.current}
      {...props}
    />
  );
};

export default LockViewersContainer;
