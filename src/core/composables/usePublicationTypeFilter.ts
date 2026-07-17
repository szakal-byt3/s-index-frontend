import { computed, ref, watch, type ComputedRef } from 'vue';

import type { EnabledResearcher } from '@/core/api/openalex';

export function usePublicationTypeFilter(researchers: ComputedRef<EnabledResearcher[]>) {
  const selectedPublicationTypes = ref<string[]>([]);

  const availablePublicationTypes = computed(() => {
    const types = researchers.value.flatMap(
      (researcher) => researcher.source_works?.map((work) => work.type).filter(Boolean) ?? [],
    );

    return [...new Set(types)].sort() as string[];
  });

  const filteredResearchers = computed(() => {
    if (!selectedPublicationTypes.value.length) return [];

    return researchers.value.flatMap((researcher) => {
      const matchingSourceWorks = (researcher.source_works || []).filter(
        (work) => work.type && selectedPublicationTypes.value.includes(work.type),
      );

      return matchingSourceWorks.length
        ? [{ ...researcher, source_works: matchingSourceWorks }]
        : [];
    });
  });

  const filterActive = computed(() => {
    const availableTypes = availablePublicationTypes.value;
    if (!availableTypes.length) return false;
    return (
      selectedPublicationTypes.value.length !== availableTypes.length ||
      availableTypes.some((type) => !selectedPublicationTypes.value.includes(type))
    );
  });

  function togglePublicationType(type: string) {
    selectedPublicationTypes.value = selectedPublicationTypes.value.includes(type)
      ? selectedPublicationTypes.value.filter((item) => item !== type)
      : [...selectedPublicationTypes.value, type];
  }

  function selectAllPublicationTypes() {
    selectedPublicationTypes.value = [...availablePublicationTypes.value];
  }

  function clearPublicationTypes() {
    selectedPublicationTypes.value = [];
  }

  watch(
    availablePublicationTypes,
    (types, previousTypes) => {
      const previousAvailable = new Set(previousTypes ?? []);
      const previousSelected = new Set(selectedPublicationTypes.value);

      const stillAvailableSelected = types.filter((type) => previousSelected.has(type));
      const newlyAvailableTypes = types.filter((type) => !previousAvailable.has(type));

      selectedPublicationTypes.value = [...stillAvailableSelected, ...newlyAvailableTypes];
    },
    { immediate: true },
  );

  return {
    availablePublicationTypes,
    clearPublicationTypes,
    filteredResearchers,
    filterActive,
    selectAllPublicationTypes,
    selectedPublicationTypes,
    togglePublicationType,
  };
}
