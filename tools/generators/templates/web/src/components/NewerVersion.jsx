// Every publish is a new permanent id, so old links keep the old build. The
// process stores the newest front end (SetFrontend); an older build says so.
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { selfId } from "../lib/net.js";
import { ao } from "../lib/process.js";
import { POLL, queryClient } from "../lib/query.js";

export default function NewerVersion() {
  const [self, setSelf] = useState(null);
  useEffect(() => setSelf(selfId()), []);
  const config = useQuery({ queryKey: ["read", "Config", {}], queryFn: () => ao.read("Config"), enabled: !!self && !!ao, ...POLL.config }, queryClient);
  const latest = config.data?.frontend?.id;
  if (!self || !latest || latest === self) return null;
  return (
    <p className="notice" role="status">
      A newer version of this app is published. <a href={`https://arweave.net/${latest}`}>Open it</a>
    </p>
  );
}
