import React from "react";

interface PageTitleProps {
  title: string;
  color: string;
}

const PageTitle: React.FC<PageTitleProps> = ({ title, color }) => {
  return (
    // mt-24 : place le titre sous la barre de navigation fixe (150 à 158 px de haut)
    <h1 className="mx-auto mt-24 font-serif text-2.5xl sm:text-5xl">
      <span className={`inline-block text-mc-${color}`}>{title}</span>
      <i className={`mx-6 font-sans text-xl not-italic text-mc-violet`}>un</i>
      <span className="inline-block text-mc-beige">livre</span>
    </h1>
  );
};

export default PageTitle;
