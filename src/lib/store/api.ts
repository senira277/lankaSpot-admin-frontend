import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    prepareHeaders: (headers) => headers,
    credentials: "include",
  }),
  tagTypes: ["Reviewer"],
  endpoints: () => ({}),
});
