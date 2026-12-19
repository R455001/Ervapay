import PageSkeleton from "@/components/data/Skeleton/Skeleton";

/** Shown while a page in the app shell loads its data (BE: real fetches). */
export default function Loading() {
  return <PageSkeleton variant="list" />;
}
