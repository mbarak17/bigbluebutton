export const getNameInitials = (name: string) => {
  const nameInitials = name.slice(0, 2);

  return nameInitials.replace(/^\w/, (c: string) => c.toUpperCase());
};

export const ASK_MODERATOR = () => 'ASK_MODERATOR';
export const ALWAYS_ACCEPT = () => 'ALWAYS_ACCEPT';
export const ALWAYS_DENY = () => 'ALWAYS_DENY';

export default {
  getNameInitials,
  ASK_MODERATOR,
  ALWAYS_ACCEPT,
  ALWAYS_DENY,
};
