"use client";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import Link from "next/link";
import { Search, RefreshCw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

import {
  bookFormSchema,
  bookToFormValues,
  type BookFormValues,
  type EditableBook,
} from "@/lib/bookForm";
import { saveBook } from "@/lib/saveBook";
import TypeSelect from "./TypeSelect";
import CategorySelect from "./CategorySelect";
import AuthorsSelect from "./AuthorsSelect";
import StarRatingInput from "./StarRatingInput";
import SuccessModal from "../SuccessModal";
import Reveal from "../Reveal";
import { useCoverSearch } from "./useCoverSearch";
import { useAuthors } from "./useAuthors";

const DEFAULT_COVER = "/default-placeholder.png";

interface NewFormProps {
  /** Livre à modifier ; absent ou null pour un ajout. */
  selectedBook?: EditableBook | null;
}

/** Titre de section avec le trait horizontal de la charte du site. */
function SectionTitle({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`relative after:absolute after:right-0 after:top-1/2 after:-z-50 after:h-px after:w-full after:bg-mc-gray after:content-[''] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

function NewForm({ selectedBook = null }: NewFormProps) {
  const isEdition = selectedBook !== null;

  const form = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: bookToFormValues(selectedBook),
  });

  const cover = useCoverSearch();
  const { authors, addAuthor } = useAuthors();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccessModalOpen, setSuccessModalOpen] = useState(false);

  // Le livre à modifier arrive après le premier rendu : on remplit le formulaire.
  const { reset } = form;
  const resetCover = cover.reset;
  useEffect(() => {
    reset(bookToFormValues(selectedBook));
    resetCover(selectedBook?.imgUrl ?? "");
  }, [selectedBook, reset, resetCover]);

  async function onSubmit(values: BookFormValues) {
    setSubmitError(null);
    try {
      await saveBook(values, { bookId: selectedBook?.id });
      setSuccessModalOpen(true);
      if (!isEdition) {
        form.reset(bookToFormValues(null));
        cover.reset();
      }
    } catch (error) {
      setSubmitError((error as Error).message);
    }
  }

  async function handleCoverSearch() {
    const url = await cover.searchByTitle(form.getValues("title"));
    form.setValue("imgUrl", url ?? "");
  }

  const { isSubmitting } = form.formState;

  return (
    <>
      <Form {...form}>
        <Reveal>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mb-24 grid grid-cols-1 text-left sm:grid-cols-3"
          >
            {/* Aperçu de la couverture */}
            <div data-reveal-item className="mx-auto">
              <SectionTitle>
                <Label>aperçu</Label>
              </SectionTitle>
              <div className="relative border-8 border-solid border-mc-beigeClair">
                {cover.loading && <Progress value={70} />}
                <figure className="border-2 border-solid border-mc-gray">
                  {cover.loading ? (
                    <p>Chargement en cours...</p>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover.preview || DEFAULT_COVER}
                      alt={
                        cover.preview
                          ? "Couverture du livre"
                          : "Couverture du livre par défaut"
                      }
                      className="book-cover"
                      width={200}
                      height={289}
                    />
                  )}
                </figure>
                <figure className="absolute -left-20 -top-1/2 -z-30 w-16 sm:-left-28 sm:-top-20 sm:w-28">
                  <Image
                    src="/images/cat2.svg"
                    width={114}
                    height={213}
                    alt=""
                  />
                </figure>
              </div>
            </div>

            <div className="col-span-2 mt-0">
              {/* Titre */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem data-reveal-item>
                    <SectionTitle className="mt-8 sm:mt-0">
                      <FormLabel>Titre et couverture</FormLabel>
                    </SectionTitle>
                    <FormControl>
                      <Input
                        placeholder="Titre du livre"
                        className="my-auto pb-6 pt-10 text-left font-serif text-2.5xl sm:text-3xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Couverture : recherche automatique ou URL saisie */}
              <FormField
                control={form.control}
                name="imgUrl"
                render={({ field }) => (
                  <FormItem data-reveal-item>
                    <p className="mt-6">Image de couverture</p>
                    <div className="flex gap-3">
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="URL de l'image"
                          {...field}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        size="sm"
                        aria-label="Rechercher la couverture à partir du titre"
                        onClick={handleCoverSearch}
                      >
                        <Search />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        aria-label="Afficher l'image de cette URL"
                        onClick={() => cover.applyUrl(field.value)}
                      >
                        <RefreshCw />
                      </Button>
                    </div>
                    {cover.error && (
                      <p className="text-sm text-mc-rose">{cover.error}</p>
                    )}
                    <FormDescription>
                      Recherchez automatiquement ou saisissez l&apos;URL de la
                      couverture.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Auteurs */}
              <FormField
                control={form.control}
                name="authors"
                render={({ field }) => (
                  <FormItem data-reveal-item>
                    <SectionTitle className="mt-10">
                      <FormLabel>Auteur/Autrice(s)</FormLabel>
                    </SectionTitle>
                    <FormControl>
                      <AuthorsSelect
                        authors={authors}
                        value={field.value.map((name) => ({
                          name,
                          value: name,
                          label: name,
                        }))}
                        onChange={(selected) =>
                          field.onChange(
                            selected.map(
                              (author) =>
                                (author as { value?: string }).value ??
                                author.name,
                            ),
                          )
                        }
                        addAuthors={async (input) => {
                          const name = await addAuthor(input);
                          if (name) field.onChange([...field.value, name]);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Sélectionnez ou créez les auteurs et autrices du livre.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Note */}
              <FormField
                control={form.control}
                name="rate"
                render={({ field }) => (
                  <FormItem data-reveal-item>
                    <SectionTitle className="mt-10">
                      <FormLabel>Notation</FormLabel>
                    </SectionTitle>
                    <FormControl>
                      <StarRatingInput
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormDescription>
                      Cliquez sur les étoiles pour noter le livre.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Avis */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem data-reveal-item>
                    <SectionTitle className="mt-10">
                      <FormLabel>Avis</FormLabel>
                    </SectionTitle>
                    <FormControl>
                      <Textarea
                        placeholder="Écrivez ici une petite description ou un résumé du livre"
                        className="custom-input"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Classification */}
              <SectionTitle data-reveal-item className="mt-10">
                <p className="mb-2 w-fit bg-mc-white pr-2">CLASSIFICATION</p>
              </SectionTitle>
              <div className="grid-col-1 grid gap-8 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem data-reveal-item>
                      <FormLabel>Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir un type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <TypeSelect />
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Type : BD, Livre, Manga...
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem data-reveal-item>
                      <FormLabel>Catégorie</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir une catégorie" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <CategorySelect />
                        </SelectContent>
                      </Select>
                      <FormDescription className="pb-10">
                        Catégorie : SF, Roman, Fantaisie...
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* En bref */}
              <SectionTitle data-reveal-item>
                <p className="mb-2 w-fit bg-mc-white pr-2">EN BREF</p>
              </SectionTitle>
              <div className="grid grid-cols-1 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem data-reveal-item>
                      <FormLabel>Statut</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={(value) =>
                            field.onChange(value === "true")
                          }
                          value={field.value ? "true" : "false"}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="true" id="present" />
                            <Label htmlFor="present">Présent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="false" id="emprunte" />
                            <Label htmlFor="emprunte">Emprunté</Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="favorite"
                  render={({ field }) => (
                    <FormItem
                      data-reveal-item
                      className="flex items-center gap-3 space-y-0 pt-4"
                    >
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true)
                          }
                        />
                      </FormControl>
                      <FormLabel className="font-medium leading-none">
                        Coup de cœur
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {submitError && (
                <p role="alert" className="pt-8 text-mc-rose">
                  {submitError}
                </p>
              )}

              <div
                data-reveal-item
                className="flex justify-center gap-6 pt-10 sm:justify-start"
              >
                <Button
                  type="submit"
                  variant="secondary"
                  size={isEdition ? "lg" : "default"}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Enregistrement..."
                    : isEdition
                      ? "Sauvegarder"
                      : "Ajouter le livre"}
                </Button>
                {isEdition && (
                  <Link
                    href={`/book/${selectedBook.id}`}
                    className={buttonVariants({
                      size: "lg",
                      variant: "destructive",
                    })}
                  >
                    Annuler
                  </Link>
                )}
              </div>
            </div>
          </form>
        </Reveal>
      </Form>
      {isSuccessModalOpen && (
        <SuccessModal
          onClose={() => setSuccessModalOpen(false)}
          successMessage={
            isEdition
              ? "Le livre a été modifié avec succès !"
              : "Le livre a été ajouté avec succès !"
          }
          isOpen={isSuccessModalOpen}
          isEdition={isEdition}
        />
      )}
    </>
  );
}

export default NewForm;
