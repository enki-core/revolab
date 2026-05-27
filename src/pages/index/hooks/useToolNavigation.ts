import { useMemo, useCallback } from "react";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";

export function useToolNavigation(allTools: any[]) {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");
  const tool = searchParams.get("tool");
  const { toolId } = useParams();
  const navigate = useNavigate();

  const activeToolObj = useMemo(() => {
    return allTools.find((t: any) => t.id === toolId || (mode === "mini" && t.id === tool)) || null;
  }, [allTools, toolId, mode, tool]);

  const handleOpenTool = useCallback((t: any) => {
    navigate(`/${t.id}`);
  }, [navigate]);

  const handleCloseTool = useCallback(() => {
    navigate('/');
  }, [navigate]);

  return { mode, tool, activeToolObj, handleOpenTool, handleCloseTool };
}