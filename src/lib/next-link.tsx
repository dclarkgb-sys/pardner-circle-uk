import React from 'react';
import { Link as RouterLink } from 'react-router-dom';

interface NextLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export default function Link({ href, children, className, ...props }: NextLinkProps) {
  return (
    <RouterLink to={href} className={className} {...props}>
      {children}
    </RouterLink>
  );
}
