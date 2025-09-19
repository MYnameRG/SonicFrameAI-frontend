export const inSeconds = ({ hours, minutes, seconds }: any): number => {
  return hours * 3600 + minutes * 60 + seconds;
};