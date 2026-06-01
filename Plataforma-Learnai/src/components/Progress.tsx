type Props = {
    value: number;
};

export default function Progress({
    value
}: Props) {
    return <h2>{value}% Completo</h2>;
}