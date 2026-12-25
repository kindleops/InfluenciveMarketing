"use client";

import dynamic from "next/dynamic";

/*
 * The instruments of the industry pages, one chunk each: all pages share one
 * route, and each loads only its own. import() stays inside dynamic(), so
 * that Next finds the instrument's styles and draws it on the server too.
 */
export const Week = dynamic(() => import("./week/Week").then((m) => m.Week));
export const Request = dynamic(() =>
  import("./request/Request").then((m) => m.Request),
);
export const Book = dynamic(() => import("./book/Book").then((m) => m.Book));
export const Street = dynamic(() =>
  import("./street/Street").then((m) => m.Street),
);
export const Claim = dynamic(() =>
  import("./claim/Claim").then((m) => m.Claim),
);
