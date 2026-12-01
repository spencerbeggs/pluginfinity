// What a bundle's entry does: hand main a loader for the module named in argv.
import { main } from "../../../src/main.js";

const module = process.env.PF_TEST_MODULE ?? "";
main(() => import(module));
