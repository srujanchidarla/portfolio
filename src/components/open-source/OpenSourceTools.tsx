import OpenSourceFeature from "@/components/open-source/OpenSourceFeature";
import { OPEN_SOURCE_TOOLS } from "@/lib/open-source";

/**
 * The published tools that open lap 09, followed by the heading for the live
 * GitHub numbers. Static, so the loading skeleton shows it too.
 */
export default function OpenSourceTools() {
  return (
    <>
      <div id="open-source" className="oss-list">
        {OPEN_SOURCE_TOOLS.map((tool) => (
          <OpenSourceFeature key={tool.id} tool={tool} />
        ))}
      </div>
      <h3 className="oss-activity-title">GitHub activity</h3>
    </>
  );
}
