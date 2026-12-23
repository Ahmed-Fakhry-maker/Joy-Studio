/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    readBinding?: (name: string) => string | undefined;
  }
}
