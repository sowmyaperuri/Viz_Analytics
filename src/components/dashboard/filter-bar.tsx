"use client";

import React, { useState, useMemo } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { PlusCircle, Filter, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import _ from "lodash";

interface FilterBarProps {
    columns: string[];
    data: any[];
    activeFilters: { [key: string]: string[] };
    onFilterChange: (key: string, values: string[] | null) => void;
}

export function FilterBar({ columns, data, activeFilters, onFilterChange }: FilterBarProps) {
    const [open, setOpen] = useState(false);

    // Identify filterable columns (categorical, text based)
    // We can assume fewer than 50 unique values usually makes a good filter
    const filterableColumns = useMemo(() => {
        return columns.filter(col => {
            // Ignore ID columns or long text (heuristic for now)
            if (col.toLowerCase().includes('id') && !col.toLowerCase().includes('segment')) return false;
            // Check uniqueness count? For now just allow all non-numeric looking columns? 
            // Or allow all columns and let user decide?
            // "Finance" data usually has Region, Segment, Year, Month.
            return true;
        });
    }, [columns]);

    // Calculate unique values for each active filter column to display stats or just for selection
    const getUniqueValues = (col: string) => {
        const values = _.uniq(data.map(row => String(row[col]))).sort();
        // Limit to reasonable amount
        return values.slice(0, 100);
    };

    return (
        <div className="flex flex-wrap items-center gap-2 p-2 mb-4 bg-muted/20 border rounded-lg backdrop-blur-md">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 border-dashed">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Filter
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Filter by column..." />
                        <CommandList>
                            <CommandEmpty>No columns found.</CommandEmpty>
                            <CommandGroup heading="Columns">
                                {filterableColumns.map(col => (
                                    <CommandItem
                                        key={col}
                                        value={col}
                                        className="cursor-pointer"
                                        onSelect={() => {
                                            // Initialize filter with empty array if not exists
                                            if (!activeFilters[col]) {
                                                onFilterChange(col, []);
                                            }
                                            setOpen(false);
                                        }}
                                    >
                                        <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                                        {col}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            <div className="flex h-8 shrink-0 items-center">
                <Separator orientation="vertical" className="mx-2 h-4" />
                <span className="text-sm text-muted-foreground mr-2">Filters:</span>
            </div>

            {Object.keys(activeFilters).length === 0 && (
                <span className="text-sm text-muted-foreground italic">No active filters</span>
            )}

            {Object.keys(activeFilters).map(col => (
                <FilterColumn
                    key={col}
                    column={col}
                    values={getUniqueValues(col)}
                    selectedValues={activeFilters[col]}
                    onChange={(newValues) => onFilterChange(col, newValues)}
                    onRemove={() => onFilterChange(col, null)}
                // Let's assume onFilterChange(col, []) keeps the pill but empty selection does nothing (no filter).
                // Actually, if we want to remove the pill, we should pass null?
                // Let's implement onRemove explicitly.
                />
            ))}

            {Object.keys(activeFilters).length > 0 && (
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 lg:px-3"
                    onClick={() => {
                        // Clear all
                        Object.keys(activeFilters).forEach(key => onFilterChange(key, null));
                    }}
                >
                    Reset
                    <X className="ml-2 h-4 w-4" />
                </Button>
            )}
        </div>
    );
}

// Sub-component for an individual column filter (Dropdown with checkboxes)
interface FilterColumnProps {
    column: string;
    values: string[];
    selectedValues: string[];
    onChange: (values: string[]) => void;
    onRemove: () => void;
}

function FilterColumn({ column, values, selectedValues, onChange, onRemove }: FilterColumnProps) {
    return (
        <div className="flex items-center gap-1">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 border-dashed bg-background/50">
                        <span className="font-semibold mr-1">{column}</span>
                        {selectedValues.length > 0 && (
                            <>
                                <Separator orientation="vertical" className="mx-2 h-4" />
                                <Badge variant="secondary" className="rounded-sm px-1 font-normal lg:hidden">
                                    {selectedValues.length}
                                </Badge>
                                <div className="hidden space-x-1 lg:flex">
                                    {selectedValues.length > 2 ? (
                                        <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                                            {selectedValues.length} selected
                                        </Badge>
                                    ) : (
                                        selectedValues.map((value) => (
                                            <Badge
                                                variant="secondary"
                                                key={value}
                                                className="rounded-sm px-1 font-normal"
                                            >
                                                {value}
                                            </Badge>
                                        ))
                                    )}
                                </div>
                            </>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                    <Command>
                        <CommandInput placeholder={`Filter ${column}...`} />
                        <CommandList>
                            <CommandEmpty>No results found.</CommandEmpty>
                            <CommandGroup>
                                {values.map((value) => {
                                    const isSelected = selectedValues.includes(value);
                                    return (
                                        <CommandItem
                                            key={value}
                                            value={value}
                                            onSelect={() => {
                                                if (isSelected) {
                                                    onChange(selectedValues.filter((v) => v !== value));
                                                } else {
                                                    onChange([...selectedValues, value]);
                                                }
                                            }}
                                            className="cursor-pointer"
                                        >
                                            <div
                                                className={cn(
                                                    "mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary ring-offset-background",
                                                    isSelected
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-transparent text-transparent"
                                                )}
                                            >
                                                <Check className={cn("h-3 w-3", isSelected ? "visible" : "invisible")} />
                                            </div>
                                            <span>{value}</span>
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
                            {selectedValues.length > 0 && (
                                <>
                                    <CommandSeparator />
                                    <CommandGroup>
                                        <CommandItem
                                            onSelect={() => onChange([])}
                                            className="justify-center text-center font-medium text-muted-foreground"
                                        >
                                            Clear filters
                                        </CommandItem>
                                    </CommandGroup>
                                </>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={onRemove}
            >
                <X className="h-4 w-4" />
            </Button>
        </div>
    );
}

function CheckIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}
