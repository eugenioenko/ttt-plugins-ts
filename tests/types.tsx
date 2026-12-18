import { h, type Component } from "ttt-plugins-ts/jsx";
const valid = <button label="OK" on_click={() => {}} />;
// @ts-expect-error misspelled callback
const badCallback = <button label="OK" onClick={() => {}} />;
// @ts-expect-error wrong checked type
const badValue = <checkbox label="OK" checked="yes" />;
// @ts-expect-error leaf widgets do not accept children
const badChildren = <button label="OK"><label text="nested" /></button>;
// @ts-expect-error text is required
const missingText = <label />;
// @ts-expect-error width is supported on labels and boxes, not buttons
const unsupportedWidth = <button label="OK" width={10} />;
// @ts-expect-error button variants are not text styles
const unsupportedStyle = <label text="OK" style="filled" />;
// @ts-expect-error only boxes support fixed width among these containers
const unsupportedContainerWidth = <hstack width={10} />;
const TypedComponent: Component<{ text: string }> = ({ text }) => <label text={text} />;
const typedComponent = <TypedComponent text="typed" />;
// @ts-expect-error typed component props remain required
const missingComponentProp = <TypedComponent />;
// @ts-expect-error component props retain their types
const invalidComponentProp = <TypedComponent text={10} />;
