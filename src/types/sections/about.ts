export interface AboutStatement {
  label: string;
  bio: string;
}

export interface AboutFooter {
  principles: readonly string[];
  mission: string;
}

export interface AboutContent {
  statement: AboutStatement;
  footer: AboutFooter;
}
