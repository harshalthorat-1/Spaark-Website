import React from 'react';
import { useResolvedMediaUrl } from '../../cms/mediaStorage';

type ResolvedVideoProps = React.VideoHTMLAttributes<HTMLVideoElement> & {
  src?: string;
  poster?: string;
};

export const ResolvedVideo = React.forwardRef<HTMLVideoElement, ResolvedVideoProps>(
  ({ src, poster, ...rest }, ref) => {
    const resolvedSrc = useResolvedMediaUrl(src);
    const resolvedPoster = useResolvedMediaUrl(poster);

    return (
      <video
        ref={ref}
        src={resolvedSrc || undefined}
        poster={resolvedPoster || undefined}
        {...rest}
      />
    );
  }
);

ResolvedVideo.displayName = 'ResolvedVideo';

type ResolvedImgProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  src?: string;
};

export const ResolvedImg: React.FC<ResolvedImgProps> = ({ src, alt = '', ...rest }) => {
  const resolvedSrc = useResolvedMediaUrl(src);
  if (!resolvedSrc) return null;
  return <img src={resolvedSrc} alt={alt} {...rest} />;
};
