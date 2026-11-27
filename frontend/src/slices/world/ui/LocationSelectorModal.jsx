import { IconMapPin } from '@tabler/icons-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Separator } from '@/core/ui/shadcn/separator';
import { DialogContent, DialogTitle, DialogDescription } from '@/core/ui/shadcn/dialog';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/core/ui/shadcn/command';
import { useLocations } from '../usecase/useLocations.js';

function LocationGroup({ heading, locations, getLabel, onSelect }) {
    return (
        <CommandGroup heading={heading}>
            <Separator className="my-2" />
            {locations.map((location) => (
                <CommandItem key={location.locationId} onSelect={() => onSelect(location)}>
                    <IconMapPin className="mr-2 h-5 w-5" />
                    {getLabel(location)}
                </CommandItem>
            ))}
        </CommandGroup>
    );
}

export default function LocationSelectorModal({ open, setOpen, onSelectLocation }) {
    const { cities, villages } = useLocations();

    const handleSelect = (location) => {
        onSelectLocation(location);
        setOpen(false);
    };

    return (
        <CommandDialog open={open} onOpenChange={setOpen}>
            <VisuallyHidden>
                <DialogTitle>Ortschaft auswählen</DialogTitle>
                <DialogDescription>Suche und wähle eine Stadt oder ein Dorf aus.</DialogDescription>
            </VisuallyHidden>
            <DialogContent className="overflow-hidden p-0 w-[90vw] max-w-[900px] max-h-[80vh]">
                <Command className="flex h-full w-full flex-col">
                    <div className="pt-6" />
                    <CommandInput placeholder="Stadt oder Dorf suchen…" className="border-b mb-3" />
                    <div className="flex-1 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
                        <CommandList className="max-h-none">
                            <CommandEmpty>Keine Ergebnisse gefunden.</CommandEmpty>
                            <LocationGroup heading="Städte" locations={cities} getLabel={(city) => city.cityName} onSelect={handleSelect} />
                            <LocationGroup heading="Dörfer" locations={villages} getLabel={(village) => village.villageName} onSelect={handleSelect} />
                        </CommandList>
                    </div>
                </Command>
            </DialogContent>
        </CommandDialog>
    );
}
