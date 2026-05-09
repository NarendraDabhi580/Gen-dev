import { AuthContext } from "pages_audit/auth";
import { useContext, useEffect, useState } from "react";
import { useQuery } from "react-query";

export const useCellOptionsFetcher = ({
  _optionsKey,
  optionsFn,
  field,
  params,
  inputValue,
  fetchOnInputChange,
}) => {
  const { authState } = useContext(AuthContext);

  const [resolvedKey, setResolvedKey] = useState<string[]>([field]);

  useEffect(() => {
    let mounted = true;

    const resolveKey = async () => {
      if (typeof _optionsKey === "function" && params) {
        try {
          const formState = params?.context?.gridContext?.formState;
          const key = _optionsKey(params, formState, authState, inputValue);
          const finalKey = key instanceof Promise ? await key : key;

          if (mounted) {
            setResolvedKey(
              Array.isArray(finalKey) ? finalKey : [finalKey ?? field]
            );
          }
        } catch (err) {}
      }
    };

    resolveKey();
    return () => {
      mounted = false;
    };
  }, [_optionsKey, params, authState, field]);

  return useQuery({
    queryKey: ["cellOptions", ...resolvedKey, inputValue], // 🔥 INPUT BASED
    queryFn: async () => {
      const result = await optionsFn(params, inputValue);
      return Array.isArray(result) ? result : [];
    },
    keepPreviousData: true,

    enabled: fetchOnInputChange
      ? inputValue
        ? inputValue?.length >= 3
        : false
      : typeof optionsFn === "function" && !!params,
    staleTime: 10 * 60 * 1000,
    cacheTime: 5 * 60 * 1000,
    retry: false,
  });
};
