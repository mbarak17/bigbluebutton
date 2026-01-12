import React, { useState, useRef } from 'react';
import { useIntl } from 'react-intl';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Styled from './styles';
import useCurrentUser from '/imports/ui/core/hooks/useCurrentUser';
import GuestPolicy from './waiting-users/guest-policy/component';
import WaitingUserSection from './waiting-users/component';
import isUserListSearchEnabled from '../user-search/service';
import { GET_GUEST_WAITING_USERS_SUBSCRIPTION, GuestWaitingUsers } from '/imports/ui/components/user-list/guest-management/waiting-users/queries';
import useDeduplicatedSubscription from '/imports/ui/core/hooks/useDeduplicatedSubscription';

const intlMessages: Record<string, { id: string; description: string }> = {
  guestPolicyLabel: {
    id: 'app.userList.userOptions.guestPolicyLabel',
    description: 'Guest policy label',
  },
};

const GuestManagement: React.FC = () => {
  const intl = useIntl();
  const [isExpanded, setIsExpanded] = useState(false);
  const { data: currentUserData } = useCurrentUser((user) => ({
    isModerator: user.isModerator,
  }));
  const searchEnabled = useRef(isUserListSearchEnabled());
  const {
    data: guestWaitingUsersData,
  } = useDeduplicatedSubscription<GuestWaitingUsers>(
    GET_GUEST_WAITING_USERS_SUBSCRIPTION,
    { skip: !searchEnabled.current },
  );

  const amIModerator = currentUserData?.isModerator;
  const shouldShowGuestManagement = !searchEnabled.current
    || (searchEnabled.current && (guestWaitingUsersData?.user_guest.length ?? 0) > 0);

  return amIModerator && shouldShowGuestManagement ? (
    <>
      <Styled.GuestManagementContainer>
        {!searchEnabled.current && (
          <>
            <Styled.ToggleButton onClick={() => setIsExpanded(!isExpanded)}>
              <Styled.ButtonContent>
                <Styled.ExpandIcon $expanded={isExpanded}>
                  <ExpandMoreIcon />
                </Styled.ExpandIcon>
                <Styled.TitleText>
                  {intl.formatMessage(intlMessages.guestPolicyLabel)}
                </Styled.TitleText>
              </Styled.ButtonContent>
            </Styled.ToggleButton>
            {isExpanded && (
              <Styled.ExpandedContent>
                <GuestPolicy />
              </Styled.ExpandedContent>
            )}
          </>
        )}
        <WaitingUserSection />
      </Styled.GuestManagementContainer>
      <Styled.Separator />
    </>
  ) : null;
};

export default GuestManagement;
