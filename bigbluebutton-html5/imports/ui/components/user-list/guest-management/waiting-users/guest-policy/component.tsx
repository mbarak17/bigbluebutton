import React, {
  ChangeEvent,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useMutation } from '@apollo/client';
import { defineMessages, useIntl } from 'react-intl';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { MenuItem, SelectChangeEvent } from '@mui/material';
import { useMeeting } from '/imports/ui/core/hooks/useMeeting';
import KEYS from '/imports/utils/keys';
import SendIcon from '@mui/icons-material/Send';
import Tooltip from '/imports/ui/components/common/tooltip/component';
import { SET_POLICY } from '/imports/ui/components/user-list/guest-management/waiting-users/mutations';
import { notify } from '/imports/ui/services/notification';
import {
  GET_GUEST_WAITING_USERS_SUBSCRIPTION,
  GuestWaitingUsers,
} from '../queries';
import Styled from './styles';
import browserInfo from '/imports/utils/browserInfo';
import logger from '/imports/startup/client/logger';
import useDeduplicatedSubscription from '/imports/ui/core/hooks/useDeduplicatedSubscription';
import {
  SET_LOBBY_MESSAGE,
} from '../mutations';
import {
  ASK_MODERATOR,
  ALWAYS_ACCEPT,
  ALWAYS_DENY,
} from '../service';

interface GuestPolicyContainerProps {
  noAutoApply?: boolean;
  onPolicyChange?: (policy: string) => void;
}

interface GuestPolicyProps {
  guestPolicy: string | null;
  guestLobbyMessage: string | null;
  guestsWaiting: number;
  noAutoApply: boolean;
  onPolicyChange?: (policy: string) => void;
}

const intlMessages = defineMessages({
  title: {
    id: 'app.userList.guest.waitingUsers',
    description: 'Label for the waiting users',
  },
  allowAllGuests: {
    id: 'app.userList.guest.allowAllGuests',
    description: 'Title for the waiting users',
  },
  denyEveryone: {
    id: 'app.userList.guest.denyEveryone',
    description: 'Title for the waiting users',
  },
  showWaitingGuests: {
    id: 'app.userList.guest.showWaitingUsersLabel',
    description: 'Title for the waiting users',
  },
  hideWaitingGuests: {
    id: 'app.userList.guest.hideWaitingUsersLabel',
    description: 'Title for the waiting users',
  },
  inputPlaceholder: {
    id: 'app.userList.guest.inputPlaceholder',
    description: 'Placeholder to guest lobby message input',
  },
  emptyMessage: {
    id: 'app.userList.guest.emptyMessage',
    description: 'Empty guest lobby message label',
  },
  sendLabel: {
    id: 'app.textInput.sendLabel',
    description: 'Text input send button label',
  },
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

const GuestPolicy: React.FC<GuestPolicyProps> = ({
  guestPolicy,
  guestLobbyMessage,
  guestsWaiting,
  noAutoApply,
  onPolicyChange,
}) => {
  const isGuestLobbyMessageEnabled = window.meetingClientSettings.public.app.enableGuestLobbyMessage;
  const intl = useIntl();
  const { isChrome } = browserInfo;
  const [guestLobbyMessageChecked, setGuestLobbyMessageChecked] = useState(false);
  const [message, setMessage] = useState(guestLobbyMessage);
  const [selectedPolicy, setSelectedPolicy] = useState(guestPolicy);
  const [setPolicy] = useMutation(SET_POLICY);
  const [setLobbyMessage] = useMutation(SET_LOBBY_MESSAGE);
  const isGuestLobbyEnabled = (selectedPolicy === ASK_MODERATOR())
    || guestsWaiting > 0;

  useEffect(() => {
    setSelectedPolicy(guestPolicy);
  }, [guestPolicy]);

  const setGuestLobbyMessage = useCallback((message: string) => {
    setLobbyMessage({
      variables: {
        message,
      },
    });
  }, []);

  const handleMessageChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  }, [setMessage]);

  const handleMessageKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === KEYS.ENTER && e.shiftKey === false) {
      e.preventDefault();
      setGuestLobbyMessage(message as string);
      setMessage('');
    }
  }, [message, setGuestLobbyMessage, setMessage]);

  const handleGuestPolicyChange = useCallback((event: SelectChangeEvent<unknown>) => {
    const newPolicy = event.target.value as string;
    if (noAutoApply) {
      setSelectedPolicy(newPolicy);
      if (onPolicyChange) {
        onPolicyChange(newPolicy);
      }
    } else {
      setPolicy({
        variables: {
          guestPolicy: newPolicy,
        },
      });
      notify(
        intl.formatMessage(intlMessages.feedbackMessage)
        + intl.formatMessage(intlMessages[newPolicy]),
        'success',
      );
    }
  }, [setPolicy, noAutoApply, onPolicyChange, intl]);

  useEffect(() => {
    setGuestLobbyMessageChecked(!!guestLobbyMessage);
  }, [guestLobbyMessage]);

  const guestsLobbyMessageForm = useMemo(() => (
    <Styled.Panel isChrome={isChrome}>
      {isGuestLobbyMessageEnabled && isGuestLobbyEnabled && (
        <Styled.GuestLobbyMessageContainer>
          <Styled.SwitchTitle
            sx={{
              margin: 0,
            }}
            control={(
              <Styled.MessageSwitch
                checked={guestLobbyMessageChecked}
                onChange={(_, checked) => {
                  setGuestLobbyMessageChecked(checked);
                  if (!checked) {
                    setGuestLobbyMessage('');
                    setMessage('');
                  }
                }}
                sx={{
                  marginRight: '1rem',
                }}
              />
            )}
            label={intl.formatMessage(intlMessages.inputPlaceholder)}
          />
          {guestLobbyMessageChecked ? (
            <>
              {guestLobbyMessage && (
                <Styled.GuestLobbyMessage>
                  {guestLobbyMessage}
                </Styled.GuestLobbyMessage>
              )}
              <Styled.InputWrapper>
                <Styled.Input
                  id="guest-lobby-message-input"
                  data-test="lobbyMessage"
                  maxLength={128}
                  placeholder={intl.formatMessage(intlMessages.inputPlaceholder)}
                  aria-label={intl.formatMessage(intlMessages.inputPlaceholder)}
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck="true"
                  value={message ?? ''}
                  onChange={handleMessageChange}
                  onKeyDown={handleMessageKeyDown}
                  onPaste={(e) => { e.stopPropagation(); }}
                  onCut={(e) => { e.stopPropagation(); }}
                  onCopy={(e) => { e.stopPropagation(); }}
                  async
                />
                <div style={{ zIndex: 10 }}>
                  <Tooltip title={intl.formatMessage(intlMessages.sendLabel)}>
                    <Styled.SendButton
                      sx={{
                        alignSelf: 'center',
                        fontSize: '0.9rem',
                        height: '100%',
                        borderRadius: '0 0.75rem 0.75rem 0',
                        minWidth: 'auto',
                        padding: '8px',
                      }}
                      variant="contained"
                      data-test="sendMessageButton"
                      onClick={() => { setGuestLobbyMessage(message as string); }}
                    >
                      <SendIcon />
                    </Styled.SendButton>
                  </Tooltip>
                </div>
              </Styled.InputWrapper>
            </>
          ) : (
            <Styled.NoMessageText>
              {intl.formatMessage(intlMessages.emptyMessage)}
            </Styled.NoMessageText>
          )}
        </Styled.GuestLobbyMessageContainer>
      )}
    </Styled.Panel>
  ), [
    intl,
    isChrome,
    isGuestLobbyMessageEnabled,
    isGuestLobbyEnabled,
    guestLobbyMessageChecked,
    message,
  ]);

  return (
    <>
      <Styled.GuestPolicyContainer>
        <Styled.GuestPolicySelector
          value={selectedPolicy}
          IconComponent={ExpandMoreIcon}
          onChange={handleGuestPolicyChange}
        >
          <MenuItem
            value={ASK_MODERATOR()}
            disabled={selectedPolicy === ASK_MODERATOR()}
            data-test="askModerator"
          >
            {intl.formatMessage(intlMessages[ASK_MODERATOR()])}
          </MenuItem>
          <MenuItem
            value={ALWAYS_ACCEPT()}
            disabled={selectedPolicy === ALWAYS_ACCEPT()}
            data-test="alwaysAccept"
          >
            {intl.formatMessage(intlMessages[ALWAYS_ACCEPT()])}
          </MenuItem>
          <MenuItem
            value={ALWAYS_DENY()}
            disabled={selectedPolicy === ALWAYS_DENY()}
            data-test="alwaysDeny"
          >
            {intl.formatMessage(intlMessages[ALWAYS_DENY()])}
          </MenuItem>
        </Styled.GuestPolicySelector>
      </Styled.GuestPolicyContainer>
      {guestsLobbyMessageForm}
    </>
  );
};

const GuestPolicyContainer: React.FC<GuestPolicyContainerProps> = ({ noAutoApply = false, onPolicyChange }) => {
  const {
    data: guestWaitingUsersData,
    loading: guestWaitingUsersLoading,
    error: guestWaitingUsersError,
  } = useDeduplicatedSubscription<GuestWaitingUsers>(GET_GUEST_WAITING_USERS_SUBSCRIPTION);

  const { data: currentMeeting } = useMeeting((meeting) => {
    const a = {
      usersPolicies: meeting.usersPolicies,
    };

    return a;
  });

  if (guestWaitingUsersLoading || !currentMeeting) {
    return null;
  }

  if (guestWaitingUsersError) {
    if (guestWaitingUsersError) logger.error('guestWaitingUsersError', guestWaitingUsersError);
    return (
      <div>
        {guestWaitingUsersError && <p>{JSON.stringify(guestWaitingUsersError)}</p>}
      </div>
    );
  }

  return (
    <GuestPolicy
      guestPolicy={currentMeeting?.usersPolicies?.guestPolicy ?? null}
      guestLobbyMessage={currentMeeting?.usersPolicies?.guestLobbyMessage ?? null}
      guestsWaiting={guestWaitingUsersData?.user_guest?.length ?? 0}
      noAutoApply={noAutoApply}
      onPolicyChange={onPolicyChange}
    />
  );
};

export default memo(GuestPolicyContainer);
